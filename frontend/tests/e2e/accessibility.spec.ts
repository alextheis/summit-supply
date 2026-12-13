import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

for (const width of [390, 1440]) {
  test('accessibility and page widths at ' + width, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/', '/about', '/contact', '/shop', '/shop/1', '/cart', '/checkout']) {
      await page.goto('http://127.0.0.1:5173' + path)
      if (path === '/shop') await expect(page.getByRole('button', { name: 'Quick add Ridgeline 28L Daypack' })).toBeVisible()
      if (path === '/shop/1') await expect(page.getByRole('button', { name: 'Add to cart' })).toBeVisible()
      if (path === '/cart') {
        await page.goto('http://127.0.0.1:5173/shop/1')
        await page.getByRole('button', { name: 'Add to cart' }).click()
        await page.getByText('View cart').click()
        await expect(page.getByRole('link', { name: 'Checkout' })).toBeVisible()
      }
      await expect(page.locator('main')).toBeVisible()
      if (path === '/checkout') await expect(page.getByText('Fill Demo Data')).toBeVisible()
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(width)
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      expect
        .soft(
          violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          path,
        )
        .toEqual([])
    }
  })
}
