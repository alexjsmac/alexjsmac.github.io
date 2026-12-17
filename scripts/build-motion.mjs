/**
 * Cuts the site's motion assets from Alex's own YouTube documentation
 * videos. Sources cache in scripts/.cache (shared with extract-stills.mjs).
 * Outputs are committed:
 *
 *   src/assets/reel/home-reel.mp4      the home hero reel — muted H.264, 720p
 *   src/data/hero-reel.json            its cue sheet: which work is on when
 *   src/assets/work/<slug>/loop.mp4    a short loop per Selected Works card
 *
 * Hero reel: short alternating clips of performance and installation work,
 * so the first screen shows the whole practice in motion. The Terminal
 * Taxonomy footage is strobe-lit, so every performance clip sits inside one
 * steadily lit window (no flashing inside a clip). The reel opens on the
 * same shot as the hero still (tt-live-blue), so the still → video handover
 * is invisible. No audience close-ups: a bystander's face shouldn't fill the
 * hero under someone else's name.
 *
 * Card loops: one steady shot each, played forward then reversed
 * ("boomerang") so the loop point never jumps.
 *
 * Requires: yt-dlp, ffmpeg.   Run: node scripts/build-motion.mjs
 */
import { execFileSync } from 'node:child_process'
import { mkdir, access, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CACHE = path.join(ROOT, 'scripts/.cache')
const OUT_VIDEO = path.join(ROOT, 'src/assets/reel/home-reel.mp4')
const OUT_CUES = path.join(ROOT, 'src/data/hero-reel.json')

const TT = { videoId: 'gVczY7dNSvo', slug: 'terminal-taxonomy' }
const CC = { videoId: '4ILKOoMnx8w', slug: 'concrete-canopy' }
const TC = { videoId: 'dxsPJuB8cak', slug: 'the-commons' }
const MU = { videoId: 'H8nsqBQeO9E', slug: 'murmuration' }

/** Hero reel, in play order. start/end are seconds into the source. */
const CLIPS = [
  { ...TT, start: 547.75, end: 549.0 }, // the electric-blue rig (hero still)
  { ...CC, start: 28.15, end: 30.35 }, // Kingsmill's façade, wide
  { ...TC, start: 10.0, end: 12.2 }, // the light columns across the garage
  { ...TT, start: 658.85, end: 660.15 }, // crowd silhouettes in blue
  { ...CC, start: 100.1, end: 102.3 }, // projected leaves drifting, close
  { ...TC, start: 34.6, end: 36.8 }, // columns flaring white, close
  { ...TT, start: 640.05, end: 641.65 }, // the rig from above
  { ...CC, start: 106.1, end: 107.8 }, // façade past a street lamp
  { ...TC, start: 64.2, end: 66.4 }, // visitors raising their hands, wide
  { ...TT, start: 677.3, end: 678.55 }, // performer against the projection
  { ...CC, start: 108.1, end: 110.3 }, // lit windows in the canopy
]

/** Card loops: one steady shot per work, boomeranged. */
const LOOPS = [
  { ...TC, start: 64.2, end: 66.8 }, // the room answering raised hands
  { ...MU, start: 12.3, end: 14.9 },
  { ...TT, start: 555.05, end: 556.45 }, // matches the card still (tt-crowd)
  { ...CC, start: 75.2, end: 77.6 }, // same shot as the card still (cc-facade)
]
const LOOP_WIDTH = 960
const LOOP_HEIGHT = 540

const FPS = 24000 / 1001
const WIDTH = 1280
const HEIGHT = 720

const exists = (p) => access(p).then(() => true, () => false)

await mkdir(CACHE, { recursive: true })
await mkdir(path.dirname(OUT_VIDEO), { recursive: true })

for (const id of new Set([...CLIPS, ...LOOPS].map((c) => c.videoId))) {
  const file = path.join(CACHE, `${id}.mp4`)
  if (await exists(file)) continue
  console.log(`downloading ${id}…`)
  execFileSync('yt-dlp', [
    '-q',
    '-f', 'bestvideo[height<=1080][ext=mp4]',
    '--no-playlist',
    '-o', file,
    `https://www.youtube.com/watch?v=${id}`,
  ])
}

// Whole frames per clip, so the cue sheet matches the encode exactly
const frames = CLIPS.map((c) => Math.round((c.end - c.start) * FPS))

const inputs = CLIPS.flatMap((c, i) => [
  '-ss', String(c.start),
  '-t', String(frames[i] / FPS),
  '-i', path.join(CACHE, `${c.videoId}.mp4`),
])
const chains = CLIPS.map(
  (_, i) =>
    `[${i}:v]fps=24000/1001,scale=${WIDTH}:${HEIGHT}:flags=lanczos,` +
    `setsar=1,format=yuv420p,setpts=PTS-STARTPTS[v${i}]`,
)
const concat =
  CLIPS.map((_, i) => `[v${i}]`).join('') +
  `concat=n=${CLIPS.length}:v=1:a=0[v]`

execFileSync(
  'ffmpeg',
  [
    '-y', '-loglevel', 'error',
    ...inputs,
    '-filter_complex', [...chains, concat].join(';'),
    '-map', '[v]',
    '-an',
    '-c:v', 'libx264',
    '-preset', 'slow',
    '-crf', '27',
    '-profile:v', 'high',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    OUT_VIDEO,
  ],
  { stdio: 'inherit' },
)

// Cue sheet: the second each clip ends at, and the work it shows
let elapsed = 0
const cues = CLIPS.map((c, i) => {
  elapsed += frames[i] / FPS
  return { until: Number(elapsed.toFixed(3)), slug: c.slug }
})
await writeFile(OUT_CUES, JSON.stringify(cues, null, 2) + '\n')

for (const loop of LOOPS) {
  const out = path.join(ROOT, `src/assets/work/${loop.slug}/loop.mp4`)
  const n = Math.round((loop.end - loop.start) * FPS)
  execFileSync(
    'ffmpeg',
    [
      '-y', '-loglevel', 'error',
      '-ss', String(loop.start),
      '-t', String(n / FPS),
      '-i', path.join(CACHE, `${loop.videoId}.mp4`),
      '-filter_complex',
      `[0:v]fps=24000/1001,scale=${LOOP_WIDTH}:${LOOP_HEIGHT}:flags=lanczos,` +
        'setsar=1,format=yuv420p,setpts=PTS-STARTPTS,split[f][b];' +
        '[b]reverse[r];[f][r]concat=n=2:v=1:a=0[v]',
      '-map', '[v]',
      '-an',
      '-c:v', 'libx264',
      '-preset', 'slow',
      '-crf', '28',
      '-profile:v', 'high',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      out,
    ],
    { stdio: 'inherit' },
  )
  const { size: loopSize } = await stat(out)
  console.log(
    `✓ ${loop.slug}/loop.mp4 — ${((2 * n) / FPS).toFixed(1)}s, ` +
      `${Math.round(loopSize / 1024)} KB`,
  )
}

const { size } = await stat(OUT_VIDEO)
console.log(
  `✓ home-reel.mp4 — ${CLIPS.length} clips, ${elapsed.toFixed(1)}s, ` +
    `${(size / 1024 / 1024).toFixed(2)} MB`,
)
