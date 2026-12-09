import { once } from 'node:events'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { AddressInfo } from 'node:net'
import { WebSocketServer } from 'ws'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { dubSupport, dubVoices, estimateDubCostUsd, OPENAI_REALTIME_DUB_MODEL } from '../src/shared/dubPlan'
import { configureOpenAiEndpoints, synthesizeSpeech } from '../src/main/pipeline/openai'
import { requestRealtimePcm } from '../src/main/pipeline/realtimeSpeech'
import { FFPROBE_PATH, runBinary } from '../src/main/pipeline/ffmpeg'

const servers: WebSocketServer[] = []
const line = { input: '¿Dónde está mi billete?', voice: 'marin' }
const fakePcm = Buffer.alloc(24_000)
for (let i = 0; i < fakePcm.length / 2; i++) {
  fakePcm.writeInt16LE(Math.round(12_000 * Math.sin(i * 2 * Math.PI * 440 / 24_000)), i * 2)
}

async function endpoint(
  onRequest: (event: Record<string, unknown>, send: (data: object) => void) => void,
  onConnect?: (url: string | undefined, authorization: string | undefined) => void
): Promise<string> {
  const server = new WebSocketServer({ host: '127.0.0.1', port: 0 })
  servers.push(server)
  server.on('connection', (peer, req) => {
    onConnect?.(req.url, req.headers.authorization)
    const send = (data: object) => peer.send(JSON.stringify(data))
    peer.on('message', (data) => onRequest(JSON.parse(data.toString()), send))
    send({ type: 'session.created' })
  })
  await once(server, 'listening')
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}/v1`
}

afterEach(async () => {
  configureOpenAiEndpoints({})
  vi.unstubAllEnvs()
  await Promise.all(servers.splice(0).map(server => new Promise<void>((resolve) => {
    for (const peer of server.clients) peer.terminate()
    server.close(() => resolve())
  })))
})

describe('direct OpenAI dubbing over Realtime', () => {
  it('lists supported voices and keeps an unknown cost unknown', () => {
    expect(dubSupport('api').models.map(m => m.id)).toEqual([OPENAI_REALTIME_DUB_MODEL])
    expect(dubVoices(OPENAI_REALTIME_DUB_MODEL).map(v => v.id)).toEqual(expect.arrayContaining(['marin', 'cedar', 'alloy']))
    expect(dubVoices(OPENAI_REALTIME_DUB_MODEL).map(v => v.id)).not.toContain('onyx')
    expect(estimateDubCostUsd(500, dubSupport('api').models[0])).toBeNull()
    expect(estimateDubCostUsd(0, dubSupport('api').models[0])).toBe(0)
  })

  it('uses the configured host and converts interleaved streaming events to playable MP3', async () => {
    const requests: Array<Record<string, unknown>> = []
    const connections: Array<Array<string | undefined>> = []
    const base = await endpoint((event, send) => {
      requests.push(event)
      send({ type: 'response.output_audio.delta', delta: fakePcm.subarray(0, 8000).toString('base64') })
      send({ type: 'response.output_audio_transcript.delta', delta: '¿Dónde' })
      send({ type: 'response.output_audio.delta', delta: fakePcm.subarray(8000).toString('base64') })
      send({ type: 'response.done', response: { status: 'completed' } })
    }, (...args) => connections.push(args))
    vi.stubEnv('OPENAI_BASE_URL', '')
    configureOpenAiEndpoints({ chatBase: base })
    const take = await synthesizeSpeech('test-key', { ...line, model: OPENAI_REALTIME_DUB_MODEL })
    expect(connections).toEqual([[`/v1/realtime?model=${OPENAI_REALTIME_DUB_MODEL}`, 'Bearer test-key']])
    expect(requests).toEqual([{
      type: 'response.create',
      response: {
        conversation: 'none',
        input: [{ type: 'message', role: 'user', content: [{ type: 'input_text', text: line.input }] }],
        instructions: expect.stringContaining('verbatim'),
        output_modalities: ['audio'],
        tools: [],
        audio: { output: { format: { type: 'audio/pcm', rate: 24000 }, voice: line.voice } }
      }
    }])
    const dir = await mkdtemp(join(tmpdir(), 'cutawan-realtime-test-'))
    try {
      const path = join(dir, 'line.mp3')
      await writeFile(path, take)
      const data = JSON.parse(await runBinary(FFPROBE_PATH, ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', path]))
      expect(data.streams[0]).toMatchObject({ codec_name: 'mp3', sample_rate: '24000', channels: 1 })
      expect(Number(data.format.duration)).toBeCloseTo(0.55, 1)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  it('does not accept a partial take when the provider rejects the response', async () => {
    const base = await endpoint((_event, send) => {
      send({ type: 'response.output_audio.delta', delta: fakePcm.toString('base64') })
      send({ type: 'response.done', response: { status: 'failed', status_details: { error: { code: 'insufficient_quota' } } } })
    })
    await expect(requestRealtimePcm(base, 'key', line, AbortSignal.timeout(2000))).rejects.toMatchObject({ status: 402 })
  })

  it('rejects completed responses without audio', async () => {
    const base = await endpoint((_event, send) => send({ type: 'response.done', response: { status: 'completed' } }))
    await expect(requestRealtimePcm(base, 'key', line, AbortSignal.timeout(2000))).rejects.toThrow('no usable audio')
  })

  it('aborts during a stalled response and closes its connection', async () => {
    let requested!: () => void
    const ready = new Promise<void>(resolve => { requested = resolve })
    const base = await endpoint(() => requested())
    const controller = new AbortController()
    const take = requestRealtimePcm(base, 'key', line, controller.signal)
    const result = expect(take).rejects.toMatchObject({ name: 'AbortError' })
    await ready
    const closed = once([...servers[0].clients][0], 'close')
    controller.abort()
    await result
    await closed
  })

  it('times out if a connection stalls', async () => {
    const base = await endpoint(() => {})
    await expect(requestRealtimePcm(base, 'key', line, AbortSignal.timeout(50))).rejects.toMatchObject({ name: 'TimeoutError' })
  })

  it('does not send an OpenAI Realtime request or key through OpenRouter', async () => {
    configureOpenAiEndpoints({ openRouter: true })
    await expect(synthesizeSpeech('or-key', { ...line, model: OPENAI_REALTIME_DUB_MODEL })).rejects.toMatchObject({ status: 409 })
  })
})
