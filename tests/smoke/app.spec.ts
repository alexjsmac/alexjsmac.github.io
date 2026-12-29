/**
 * Runtime smoke test. Lint and the build can't see a WebGL scene that crashes
 * or draws nothing, a page that throws on mount, or a scroll/animation library
 * that stopped working, and those are what a dependency bump tends to break.
 *
 * The quality tier is always pinned with `?q=`: auto-detection depends on the
 * machine's core count, so an unpinned run would test different things on
 * different runners.
 */
import { readFileSync } from 'node:fs'
import { test as base, expect, type Page } from '@playwright/test'
import { PNG } from 'pngjs'

const seo: Record<string, { title: string }> = JSON.parse(
  readFileSync('src/data/seo.json', 'utf8'),
)

/**
 * Floors for the scene checks below. The working scene measures about 24
 * (spread) and 13 (motion) at both tiers; with the scene's contents removed,
 * leaving only the Effects pass, spread is 0.
 */
const MIN_SPREAD = 5
const MIN_MOTION = 0.5

/** Every test fails on any console error or uncaught exception. */
const test = base.extend<{ failOnErrors: void }>({
  failOnErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text())
      })
      page.on('pageerror', (err) => errors.push(String(err)))
      await use()
      expect(errors, 'console/page errors').toEqual([])
    },
    { auto: true },
  ],
})

/** Load a page as a returning visitor, who never sees the intro gate. */
async function openPastGate(page: Page, path: string) {
  await page.addInitScript(() => localStorage.setItem('intro-dismissed', '1'))
  await page.goto(path)
}

/**
 * Screenshot of the WebGL canvas alone. The page content is hidden first, as
 * it sits on top of the canvas and would mask a scene that drew nothing.
 */
async function sceneScreenshot(page: Page): Promise<PNG> {
  await page.addStyleTag({
    content: '#root > :not(.scene-canvas) { visibility: hidden !important; }',
  })
  return PNG.sync.read(await page.locator('.scene-canvas canvas').screenshot())
}

/**
 * Mean luminance (0-255) of each 32px block. The Effects pass lays animated
 * film grain over everything, so per-pixel checks would see detail and motion
 * even in an empty scene; averaging over blocks cancels the grain out.
 */
function blockLuminance({ data, width, height }: PNG): number[] {
  const BLOCK = 32
  const blocks: number[] = []
  for (let by = 0; by + BLOCK <= height; by += BLOCK) {
    for (let bx = 0; bx + BLOCK <= width; bx += BLOCK) {
      let sum = 0
      for (let y = by; y < by + BLOCK; y++) {
        for (let x = bx; x < bx + BLOCK; x++) {
          const i = (y * width + x) * 4
          sum +=
            0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!
        }
      }
      blocks.push(sum / BLOCK ** 2)
    }
  }
  return blocks
}

/** Standard deviation across blocks: near 0 for a blank or flat canvas. */
function spread(blocks: number[]): number {
  const mean = blocks.reduce((a, b) => a + b, 0) / blocks.length
  return Math.sqrt(
    blocks.reduce((a, b) => a + (b - mean) ** 2, 0) / blocks.length,
  )
}

/** Mean absolute change per block between two frames. */
function motion(a: number[], b: number[]): number {
  return a.reduce((sum, v, i) => sum + Math.abs(v - b[i]!), 0) / a.length
}

for (const [label, button] of [
  ['with sound', 'Enter with sound'],
  ['muted', 'or enter muted'],
] as const) {
  test(`intro gate: entering ${label} reveals the page and is remembered`, async ({
    page,
  }) => {
    await page.goto('/?q=low')
    const gate = page.getByRole('dialog')
    await expect(gate).toBeVisible()

    await gate.getByRole('button', { name: button }).click()
    await expect(gate).toBeHidden()
    await expect(page.locator('#main h1')).toBeVisible()

    await page.reload()
    await expect(page.locator('#main h1')).toBeVisible()
    await expect(gate).toBeHidden()
  })
}

for (const q of ['low', 'high'] as const) {
  test(`scene renders and animates at q=${q}`, async ({ page }) => {
    test.slow()
    await openPastGate(page, `/?q=${q}`)
    await expect(page.locator('.scene-canvas canvas')).toBeVisible()

    let first: number[] = []
    await expect(async () => {
      first = blockLuminance(await sceneScreenshot(page))
      expect(spread(first)).toBeGreaterThan(MIN_SPREAD)
    }).toPass({ timeout: 30_000 })

    await expect(async () => {
      const next = blockLuminance(await sceneScreenshot(page))
      expect(motion(first, next)).toBeGreaterThan(MIN_MOTION)
    }).toPass({ timeout: 30_000 })

    // SceneBoundary swallows a scene crash and swaps in the CSS gradient.
    await expect(page.locator('body')).not.toHaveClass(/no-scene/)
  })
}

test('smooth scroll: the wheel moves the page through Lenis', async ({
  page,
}) => {
  await openPastGate(page, '/?q=low')
  await expect(page.locator('html')).toHaveClass(/\blenis\b/)
  await page.mouse.move(640, 360)
  await page.mouse.wheel(0, 1200)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000)
})

test('client-side navigation: header links swap the page and reset scroll', async ({
  page,
}) => {
  await openPastGate(page, '/?q=low')
  // Survives only if no link triggers a full page load.
  await page.evaluate(() => Object.assign(window, { __sameDocument: true }))

  const nav = page.getByRole('navigation', { name: 'Main' })
  for (const [name, path] of [
    ['Work', '/work'],
    ['Sunntack', '/sunntack'],
    ['About', '/about'],
    ['Contact', '/contact'],
  ] as const) {
    await page.evaluate(() => window.scrollTo(0, 600))
    await nav.getByRole('link', { name }).click()
    await expect(page).toHaveURL(new RegExp(`${path}$`))
    await expect(page).toHaveTitle(seo[path]!.title)
    await expect(page.locator('#main h1')).toBeVisible()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  }
  expect(await page.evaluate(() => '__sameDocument' in window)).toBe(true)
})

for (const path of [
  ...Object.keys(seo),
  '/work/the-commons',
  '/work/murmuration',
]) {
  test(`deep link ${path} mounts`, async ({ page }) => {
    await openPastGate(page, `${path}?q=static`)
    await expect(page.locator('#main h1')).toBeVisible()
    if (seo[path]) await expect(page).toHaveTitle(seo[path].title)
  })
}

test('reduced motion: no WebGL and native scroll', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openPastGate(page, '/')
  await expect(page.locator('#main h1')).toBeVisible()
  await expect(page.locator('body')).toHaveClass(/no-scene/)
  await expect(page.locator('.scene-canvas')).toHaveCount(0)
  await expect(page.locator('html')).not.toHaveClass(/\blenis\b/)
})
