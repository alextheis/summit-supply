import { test, expect, type Page } from '@playwright/test'

async function reviewLastMedium(page: Page) {
  await page.goto('http://127.0.0.1:5173/shop/13')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await click('M')
  await click('Add to cart')
  await page.getByRole('link', { name: 'View cart' }).click()
  await page.getByRole('link', { name: 'Checkout' }).click()
  for (const name of [
    'Fill Demo Data',
    'Continue to shipping',
    'Continue to payment',
    'Review order',
  ])
    await click(name)
  await expect(page.getByRole('button', { name: 'Place order' })).toBeVisible()
}

test('two profiles reviewing the last medium cannot both buy it', async ({ page, browser }) => {
  const other = await browser.newPage({ viewport: { width: 390, height: 844 } })
  try {
    await Promise.all([reviewLastMedium(page), reviewLastMedium(other)])
    await page.getByRole('button', { name: 'Place order' }).click()
    await expect(page.getByText(/^SS-/)).toBeVisible()
    await other.getByRole('button', { name: 'Place order' }).click()
    await expect(other.getByRole('alert')).toContainText('Alpine Fleece Jacket · M')
    await other.getByRole('link', { name: 'Edit cart' }).click()
    await expect(other.getByRole('alert')).toContainText('Only 0 available')
    await expect(other.getByRole('button', { name: 'Remove' })).toBeEnabled()
  } finally {
    await other.close()
  }
})
