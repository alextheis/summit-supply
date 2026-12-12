import { test, expect } from '@playwright/test'
for (const width of [390, 1440]) {
  test('home links and inventory at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('http://127.0.0.1:5173/')
    const home = page.locator('main')
    await expect(home.locator('article')).toHaveCount(4)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    for (const name of ['Backpacks', 'Camping', 'Footwear', 'Apparel', 'Accessories']) {
      await home.getByRole('link', { name, exact: true }).click()
      await expect(page.locator('article')).toHaveCount(4)
      await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      await page.goBack()
    }
    await home.getByRole('link', { name: 'View Ridgeline 28L Daypack' }).click()
    await expect(page).toHaveURL(/shop\/1$/)
    await page.goBack()
    await home.getByRole('link', { name: /Shop winter gear/ }).click()
    await expect(page.locator('article')).toHaveCount(4)
    await page.goBack()
    await home.getByRole('link', { name: /About us/i }).click()
    await expect(page).toHaveURL(/about$/)
  })
}

for (const width of [390, 1440]) {
  test('about profiles and shop at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('http://127.0.0.1:5173/about')
    await expect(page.locator('article')).toHaveCount(4)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    for (const portrait of await page.locator('article img').all()) {
      await portrait.scrollIntoViewIfNeeded()
      await expect
        .poll(() => portrait.evaluate((i: HTMLImageElement) => i.naturalWidth))
        .toBeGreaterThan(0)
    }
    await page.getByRole('link', { name: 'Shop gear' }).click()
    await expect(page.locator('article')).toHaveCount(20)
  })
}
