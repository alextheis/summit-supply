import {test, expect} from '@playwright/test'

for (const width of [390,1440]) {
  test('catalog and cart at '+width, async ({page})=>{
    await page.setViewportSize({width,height:900})
    await page.goto('http://127.0.0.1:5173/shop')
    await expect(page.locator('article')).toHaveCount(20)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
    await page.getByRole('searchbox').fill('fleece')
    await page.getByRole('button',{name:/Quick add/}).click()
    await expect(page.getByRole('button',{name:'XL',exact:true})).toBeDisabled()
    await page.getByRole('button',{name:'M',exact:true}).click()
    await page.getByRole('button',{name:'Add to cart',exact:true}).click()
    await expect(page.getByRole('dialog')).toContainText('$89.99')
    await page.getByText('View cart').click()
    await page.reload()
    await expect(page.locator('main')).toContainText('Alpine Fleece Jacket')
    await page.getByText('Remove').click()
    await page.getByText('Undo').click()
    await expect(page.locator('main')).toContainText('$89.99')
  })
}
