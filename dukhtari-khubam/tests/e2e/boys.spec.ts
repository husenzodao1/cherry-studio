import { expect, signedIn, test } from './fixtures'

test('a new phone asks "a boy or a girl"; a boy gets the boys\' look, words and catalogue', async ({ page, server: _, errors }) => {
  const asked: string[] = []
  page.on('request', (r) => { if (r.url().includes('/api/v1/bundle')) asked.push(r.url()) })
  // a phone that never chose (the fixture's girls' mode is taken away before the first page)
  await page.addInitScript(() => { if (!sessionStorage.getItem('fresh')) { sessionStorage.setItem('fresh', '1'); localStorage.setItem('dk.prefs', JSON.stringify({ locale: 'tg' })) } })
  await page.goto('/start')
  await expect(page.locator('#splash')).toBeHidden({ timeout: 10_000 })
  await expect(page.getByRole('heading', { name: 'Ҷинси худро ворид кунед' })).toBeVisible()
  await expect(page.locator('.gender-card.is-boy')).toContainText('Ман писар')
  await expect(page.locator('.gender-card.is-girl')).toContainText('Ман духтар')
  await page.waitForTimeout(700)
  await page.screenshot({ path: 'test-results/gender-pick.png' })
  await page.locator('.gender-card.is-boy').click()
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'boy')
  await expect(page.locator('.google-btn')).toBeVisible()
  await expect(page.locator('.start-title')).toContainText('Қувват дар дониш аст')
  // no flowers or butterflies: the logo's mosaic
  await expect(page.locator('.bd-mosaic')).toHaveCount(1)
  await expect(page.locator('.bd-tulip, .bd-lotus, .bd-crocus, .bd-petals')).toHaveCount(0)
  await expect.poll(() => asked.some((u) => u.includes('audience=boys'))).toBe(true)
  await page.screenshot({ path: 'test-results/boy-start.png' })
  expect(errors).toEqual([])
})

test('a boy\'s profile keeps boys\' mode; the settings switch it back to girls\'', async ({ page, server: _, errors }) => {
  await signedIn(page)
  const asked: string[] = []
  page.on('request', (r) => { if (r.url().includes('/api/v1/bundle')) asked.push(r.url()) })
  // the profile says a boy (it came with the account)
  await page.addInitScript(() => {
    const p = JSON.parse(localStorage.getItem('dk.progress') ?? '{}')
    localStorage.setItem('dk.progress', JSON.stringify({ ...p, gender: 'boy' }))
  })
  await page.goto('/')
  await expect(page.locator('#splash')).toBeHidden({ timeout: 10_000 })
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'boy')
  await expect(page.locator('.motto')).toContainText('Қувват')
  // a line gem where the girls' lotus stands; the logo's mosaic behind
  await expect(page.locator('.hello-sign')).toBeVisible()
  await expect(page.locator('.hello-flower')).toHaveCount(0)
  await expect(page.locator('.bd-mosaic')).toHaveCount(1)
  // the boys' catalogue is asked for (the girls' one this phone had before is not kept on)
  await expect.poll(() => asked.some((u) => u.includes('audience=boys'))).toBe(true)
  // nothing on the screen speaks to a girl
  expect(await page.locator('main').innerText()).not.toMatch(/дугона|духтарам|🌸|💕/i)
  await page.waitForTimeout(900)
  await page.screenshot({ path: 'test-results/boy-home.png' })
  // one look for both: no girls'/boys' picker in the settings
  await page.goto('/settings')
  await expect(page.locator('.mode-seg')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('a boy in Russian: the boys\' heading, no poems about beauties, the gem and the mosaic', async ({ page, server: _, errors }) => {
  await signedIn(page)
  await page.addInitScript(() => {
    const p = JSON.parse(localStorage.getItem('dk.progress') ?? '{}')
    localStorage.setItem('dk.progress', JSON.stringify({ ...p, gender: 'boy' }))
    localStorage.setItem('dk.prefs', JSON.stringify({ locale: 'ru', mode: 'boy' }))
  })
  await page.goto('/')
  await expect(page.locator('#splash')).toBeHidden({ timeout: 10_000 })
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'boy')
  await expect(page.getByText('7 школ для юношей')).toBeVisible()
  await expect(page.locator('.hello-sign')).toBeVisible()
  const text = await page.locator('main').innerText()
  expect(text).not.toMatch(/девуш|подруг|красав|лунолик|принцесс/i)
  await page.waitForTimeout(900)
  await page.screenshot({ path: 'test-results/boy-home-ru.png' })
  expect(errors).toEqual([])
})
