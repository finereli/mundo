// The voice for the [[...]] buttons: Azure, called directly with each
// course's voice and settings (kit/src/worker/tts.ts), so the course apps
// don't have to be running or redeployed. One key (AZURE_SPEECH_KEY) works
// for every voice in its region. Each clip is made once and cached.

export interface SpeechEnv {
  AZURE_SPEECH_KEY?: string
  AZURE_SPEECH_REGION?: string
}

// A short pause before each clip, as in the course apps: a phone cuts off
// the start of a short word otherwise (the c of casa).
const LEAD_MS = 300

// The voices learned from whole sentences, and some words come out wrong on
// their own: the Portuguese one drops the s of sumo. So we ask for a single
// word at the end of a phrase and cut the phrase off (lastWord). The dots
// leave a gap to cut in. A <break> there would be easier to find, but the
// voice starts afresh after one, and drops the s again.
// ms: how long the phrase lasts at the least, so the gap is after it and not
// inside it. Macedonian, Russian and Hebrew came out fine alone, and leave no
// such gap.
const CARRIER: Record<string, { phrase: string; ms: number }> = {
  'pt-PT': { phrase: 'A palavra é...', ms: 1000 },
  'en-CA': { phrase: 'The word is...', ms: 600 },
  'en-US': { phrase: 'The word is...', ms: 600 },
}
const RATE = 24000
const QUIET = 0.01 // of the loudest 10 ms
const GAP_MS = 100 // a shorter one is the closed lips of a p or a b

const xml = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!)

async function hash(s: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function say(env: SpeechEnv, lang: { speech: { voice: string; locale: string } }, text: string): Promise<Uint8Array> {
  if (!env.AZURE_SPEECH_KEY || !env.AZURE_SPEECH_REGION) throw new Error('AZURE_SPEECH_KEY is not set')
  const { voice, locale } = lang.speech
  // A stress mark (молоко́) is for the eye: we don't know what the voice
  // makes of it, so it hears the plain word.
  const spoken = text.replace(/\u0301/g, '')
  const alone = !/\s/.test(spoken.trim()) ? CARRIER[locale] : undefined
  const cache = caches.default
  const key = new Request(`https://tts-cache.internal/mundo/${await hash(`azure|${voice}|lead${LEAD_MS}|${alone ? `${alone.phrase}|` : ''}${spoken}`)}`)
  const hit = await cache.match(key)
  if (hit) return new Uint8Array(await hit.arrayBuffer())
  let audio: Uint8Array | null = null
  if (alone) {
    const all = await ask(env, lang.speech, xml(`${alone.phrase} ${spoken}${/[.!?]$/.test(spoken) ? '' : '.'}`), 'raw-24khz-16bit-mono-pcm')
    audio = lastWord(all, alone.ms)
    if (!audio) console.warn('say: no gap found before', spoken)
  }
  audio ??= await ask(env, lang.speech, xml(spoken), 'audio-24khz-48kbitrate-mono-mp3', LEAD_MS)
  await cache.put(key, new Response(audio, { headers: { 'Content-Type': audioType(audio), 'Cache-Control': 'public, max-age=31536000, immutable' } }))
  return audio
}

// The same SSML as the course apps: a touch slower than normal.
async function ask(env: SpeechEnv, { voice, locale }: { voice: string; locale: string }, body: string, format: string, lead = 0): Promise<Uint8Array> {
  const pause = lead ? `<break time="${lead}ms"/>` : ''
  const ssml = `<speak version="1.0" xml:lang="${locale}"><voice name="${voice}">${pause}<prosody rate="-10%">${body}</prosody></voice></speak>`
  const res = await fetch(`https://${env.AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': env.AZURE_SPEECH_KEY!,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': format,
      'User-Agent': 'mundo',
    },
    body: ssml,
  })
  if (!res.ok) throw new Error(`Azure ${res.status}: ${(await res.text()).slice(0, 200)}`)
  return new Uint8Array(await res.arrayBuffer())
}

export const audioType = (a: Uint8Array) => (a[0] === 0x52 && a[1] === 0x49 ? 'audio/wav' : 'audio/mpeg') // RIFF

// What comes after the first gap in the phrase, as a WAV with LEAD_MS of
// silence first. Null when there's no such gap, or nothing after it.
export function lastWord(pcm: Uint8Array, phraseMs: number): Uint8Array<ArrayBuffer> | null {
  const n = pcm.length >> 1
  const at = new DataView(pcm.buffer, pcm.byteOffset, n * 2)
  const STEP = RATE / 100 // 10 ms
  const level: number[] = []
  for (let i = 0; i + STEP <= n; i += STEP) {
    let sum = 0
    for (let j = i; j < i + STEP; j++) sum += at.getInt16(j * 2, true) ** 2
    level.push(Math.sqrt(sum / STEP))
  }
  const quiet = Math.max(...level) * QUIET
  const first = level.findIndex((l) => l > quiet)
  const end = level.map((l) => l > quiet).lastIndexOf(true)
  let start = -1
  for (let i = first + phraseMs / 10, run = 0; first >= 0 && i <= end; i++) {
    if (level[i] <= quiet) run++
    else if (run >= GAP_MS / 10) {
      start = i
      break
    } else run = 0
  }
  if (start < 0) return null
  // A soft s or f starts below what counts as loud, so keep a little before
  // it, and a little after the end.
  const from = Math.max(0, start - 4) * STEP
  const to = Math.min(n, (end + 16) * STEP)
  const lead = (RATE * LEAD_MS) / 1000 - (start * STEP - from)
  const size = (lead + to - from) * 2
  const wav = new Uint8Array(44 + size)
  const h = new DataView(wav.buffer)
  const text = (o: number, t: string) => [...t].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)))
  text(0, 'RIFF')
  h.setUint32(4, 36 + size, true)
  text(8, 'WAVEfmt ')
  h.setUint32(16, 16, true)
  h.setUint16(20, 1, true) // PCM
  h.setUint16(22, 1, true) // mono
  h.setUint32(24, RATE, true)
  h.setUint32(28, RATE * 2, true)
  h.setUint16(32, 2, true)
  h.setUint16(34, 16, true)
  text(36, 'data')
  h.setUint32(40, size, true)
  wav.set(pcm.subarray(from * 2, to * 2), 44 + lead * 2)
  return wav
}
