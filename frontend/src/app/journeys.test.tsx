import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, fireEvent, within, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { App } from './App'
import { pendingKey } from '../api/orders'

const pack = {
  id: 1,
  name: 'Daypack',
  category: 'Backpacks',
  description: 'Rainproof mesh',
  price_cents: 8999,
  image_path: '/products/1.webp',
  specifications: { Weight: '820 g' },
  featured_rank: 1,
  stock: 5,
  variants: [{ id: 1, size_code: 'DEFAULT', stock: 5 }],
}
const fleece = {
  ...pack,
  id: 2,
  name: 'Fleece',
  category: 'Apparel',
  featured_rank: 2,
  stock: 4,
  variants: [
    { id: 2, size_code: 'M', stock: 1 },
    { id: 3, size_code: 'L', stock: 3 },
    { id: 4, size_code: 'XL', stock: 0 },
  ],
}
const inventory = [pack, fleece]
const cartKey = 'summit.cart.v1'
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const mock = vi.fn<typeof fetch>()
beforeEach(() => {
  mock.mockReset().mockImplementation(async () => json(inventory))
  vi.stubGlobal('fetch', mock)
  // jsdom has no native modal implementation.
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.open = true
    },
    close(this: HTMLDialogElement) {
      this.open = false
    },
  })
})
afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
const mount = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
const click = (label: string) => fireEvent.click(screen.getByText(label, { exact: true }))
const button = (name: string) => screen.getByRole('button', { name })
const press = (name: string) => fireEvent.click(button(name))
const byLink = (name: string) => screen.getByRole('link', { name })
const change = (el: HTMLElement, value: string) => fireEvent.change(el, { target: { value } })
it('searches descriptions, combines size and stock filters, and clears empty results', async () => {
  mount('/shop')
  const search = await screen.findByRole('searchbox')
  change(search, 'mesh')
  change(screen.getByLabelText('Sort by'), 'high')
  press('Apparel')
  press('Filters')
  const drawer = within(screen.getByRole('dialog'))
  change(drawer.getByLabelText('min price'), '20')
  change(drawer.getByLabelText('max price'), '90')
  click('XL')
  click('In stock only')
  click('Show 0 products')
  expect(screen.getByText(/No gear matches/)).toBeTruthy()
  click('Clear all filters')
  expect(screen.getAllByRole('article')).toHaveLength(2)
  press('Quick add Fleece')
  expect((button('XL') as HTMLButtonElement).disabled).toBe(true)
  press('M')
  press('Add to cart')
  expect(screen.getByRole('dialog').textContent).toContain('Size M')
  click('View cart')
  expect((button('Increase quantity') as HTMLButtonElement).disabled).toBe(true)
  click('Remove')
  expect(screen.queryByText('Checkout')).toBeNull()
  click('Undo')
  expect(byLink('Checkout')).toBeTruthy()
})
it('keeps product sizes separate and restores quantities after remount', async () => {
  const view = mount('/shop/2')
  await screen.findByText('Specifications')
  press('Zoom product image')
  expect(button('Zoom product image').getAttribute('aria-pressed')).toBe('true')
  press('M')
  press('Add to cart')
  press('Close')
  press('L')
  change(screen.getByLabelText('Quantity'), '2')
  press('Add to cart')
  click('View cart')
  expect(screen.getByText('Size M')).toBeTruthy()
  expect(screen.getByText('Size L')).toBeTruthy()
  fireEvent.click(screen.getAllByRole('button', { name: 'Decrease quantity' })[1])
  view.unmount()
  mount('/cart')
  await screen.findByText('Size M')
  expect(screen.getByText('Size L')).toBeTruthy()
  expect(JSON.parse(localStorage.getItem(cartKey)!)).toEqual({ 2: 1, 3: 1 })
})
it('synchronizes cart drawer and page and applies free shipping', async () => {
  mount('/shop')
  await screen.findByText('Daypack')
  press('Quick add Daypack')
  press('Increase quantity')
  expect(screen.getByText('You qualify for free standard shipping.')).toBeTruthy()
  click('View cart')
  press('Cart (2)')
  fireEvent.click(within(screen.getByRole('dialog')).getByLabelText('Decrease quantity'))
  press('Close')
  expect(screen.getByText('$96.99')).toBeTruthy()
})
it('offers a retry on inventory failure and a return route for unknown products', async () => {
  mock.mockRejectedValueOnce(new Error('offline'))
  mount('/shop/999')
  await screen.findByRole('alert')
  click('Retry')
  await screen.findByText('Page not found')
  click('Back to shop')
  expect(screen.getAllByRole('article')).toHaveLength(2)
})
const item = {
  variant_id: 1,
  quantity: 1,
  available: 5,
  unit_price_cents: 8999,
  line_total_cents: 8999,
  product_name: 'Daypack',
  size_code: 'DEFAULT',
  image_path: pack.image_path,
}
const quote = { items: [item], subtotal_cents: 8999, shipping_cents: 700, total_cents: 9699 }
const receipt = {
  ...quote,
  confirmation_number: 'SS-2026-ABC123',
  created_at: '2026-12-12T16:00:00Z',
  shipping_address: { street: '123 Trail Lane', city: 'Columbus', state: 'OH', zip: '43215' },
  full_name: 'Alex Morgan',
  estimated_delivery_date: '2026-12-18',
  masked_payment_method: 'Visa •••• 4242',
  shipping_method: 'standard',
}
async function begin() {
  localStorage.setItem(cartKey, '{"1":1}')
  mount('/checkout')
  await screen.findByText('Fill Demo Data')
  click('Fill Demo Data')
  click('Continue to shipping')
  click('Continue to payment')
}
async function review() {
  mock.mockResolvedValueOnce(json(quote))
  click('Review order')
  await screen.findByText('Place order')
}
it('handles lost responses with a stable key and clears the cart only after confirmation', async () => {
  await begin()
  await review()
  mock.mockRejectedValueOnce(new Error('lost'))
  click('Place order')
  await screen.findByText(/Order status uncertain/)
  const key = sessionStorage.getItem(pendingKey)
  expect(key).toBeTruthy()
  expect(localStorage.getItem(cartKey)).toBe('{"1":1}')
  mock.mockResolvedValueOnce(json(receipt))
  click('Retry original order')
  await screen.findByText(receipt.confirmation_number)
  const attempts = mock.mock.calls.filter(([url]) => url === '/api/v1/orders')
  expect(attempts.map(([, init]) => new Headers(init?.headers).get('Idempotency-Key'))).toEqual([
    key,
    key,
  ])
  expect(sessionStorage.getItem(pendingKey)).toBeNull()
  await waitFor(() => expect(localStorage.getItem(cartKey)).toBe('{}'))
  const print = vi.spyOn(window, 'print').mockImplementation(() => {})
  click('Print / Save as PDF')
  expect(print).toHaveBeenCalledOnce()
  click('Continue shopping')
  expect(screen.getAllByRole('article')).toHaveLength(2)
})
it('requires fresh consent for a new price and shipping total', async () => {
  await begin()
  await review()
  const revised = {
    ...quote,
    shipping_cents: 0,
    subtotal_cents: 10000,
    total_cents: 10000,
    items: [
      {
        ...item,
        reviewed_unit_price_cents: 8999,
        unit_price_cents: 10000,
        line_total_cents: 10000,
      },
    ],
  }
  mock.mockResolvedValueOnce(
    json({ code: 'PRICE_CHANGED', message: 'Review changes.', details: revised }, 409),
  )
  click('Place order')
  await screen.findByText(/89.99 → \$100.00/)
  expect(screen.getByText('Confirm revised order')).toBeTruthy()
  expect(screen.getByText('Free')).toBeTruthy()
  expect(sessionStorage.getItem(pendingKey)).toBeNull()
  expect(localStorage.getItem(cartKey)).toBe('{"1":1}')
})
it('blocks unavailable items before submission', async () => {
  await begin()
  mock.mockResolvedValueOnce(json({ ...quote, items: [{ ...item, available: 0 }] }))
  click('Review order')
  await screen.findByText(/only 0 available/)
  expect(screen.queryByText('Place order')).toBeNull()
  expect(sessionStorage.getItem(pendingKey)).toBeNull()
})
it('handles declined cards without clearing the cart', async () => {
  await begin()
  fireEvent.click(screen.getByLabelText(/0002/))
  await review()
  mock.mockResolvedValueOnce(json({ code: 'DECLINED', message: 'Payment declined.' }, 422))
  click('Place order')
  await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('declined'))
  expect(localStorage.getItem(cartKey)).toBe('{"1":1}')
  click('Back')
  fireEvent.click(screen.getByLabelText(/4242/))
  expect((screen.getByLabelText(/4242/) as HTMLInputElement).checked).toBe(true)
})
it('uses the same site footer on shop and home', async () => {
  mount('/shop')
  await screen.findByText('Daypack')
  expect(
    within(screen.getByRole('contentinfo')).getByRole('link', { name: 'About Us' }),
  ).toBeTruthy()
})
