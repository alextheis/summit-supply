import { test, expect } from '@playwright/test'

test('explicit same-tab retry after the final headlamp response is lost', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173/shop/18')
  await page.getByRole('button', { name: 'Add to cart' }).click()
  await page.getByText('View cart').click()
  await page.getByText('Checkout', { exact: true }).click()
  const review = async () => {
    for (const name of [
      'Fill Demo Data',
      'Continue to shipping',
      'Continue to payment',
      'Review order',
    ])
      await page.getByRole('button', { name }).click()
  }
  const keys: string[] = []
  let confirmation = ''
  await page.route('**/api/v1/orders', async (route) => {
    keys.push(route.request().headers()['idempotency-key'])
    const result = await route.fetch()
    if (keys.length === 1) {
      expect(result.status()).toBe(201)
      confirmation = (await result.json()).confirmation_number
      await route.abort()
    } else {
      expect(result.status()).toBe(200)
      await route.fulfill({ response: result })
    }
  })
  await review()
  await page.getByRole('button', { name: 'Place order' }).click()
  await expect(page.getByRole('alert')).toContainText('uncertain')
  await page.reload()
  await expect(page.getByText('Fill Demo Data')).toBeVisible()
  expect(keys).toHaveLength(1)
  expect(await page.evaluate(() => Object.keys(sessionStorage))).toEqual(['summit.pending.v1'])
  await review()
  await page.getByRole('button', { name: 'Retry original order' }).click()
  await expect(page.getByText(confirmation, { exact: true })).toBeVisible()
  expect(keys).toEqual([keys[0], keys[0]])
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0)
})

test('unavailable inventory can be retried and invalid links recover', async ({ page }) => {
  await page.route('**/api/v1/products', (route) => route.abort(), { times: 1 })
  await page.goto('http://127.0.0.1:5173/shop')
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.locator('article')).toHaveCount(20)
  await page.goto('http://127.0.0.1:5173/not-a-page')
  await page.getByText('Back to shop').click()
  await expect(page.locator('article')).toHaveCount(20)
})
