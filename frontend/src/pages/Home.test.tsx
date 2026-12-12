import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import { CartProvider } from '../features/cart/Cart'
import { Home } from './Home'
import type { Product } from '../api/inventory'

it('links all five categories and displays ranked inventory with current price and availability', () => {
  const products: Product[] = ['Backpacks', 'Camping', 'Footwear', 'Apparel', 'Accessories'].map(
    (category, i) => ({
      id: i + 1,
      name: 'Product ' + i,
      category,
      description: '',
      price_cents: 1234 + i,
      image_path: '/products/' + (i + 1) + '.webp',
      specifications: {},
      featured_rank: i === 4 ? null : 4 - i,
      stock: i,
      variants: [{ id: i + 1, size_code: 'DEFAULT', stock: i }],
    }),
  )
  render(
    <MemoryRouter>
      <CartProvider products={products}>
        <Home products={products} />
      </CartProvider>
    </MemoryRouter>,
  )
  for (const p of products)
    expect(screen.getByRole('link', { name: p.category }).getAttribute('href')).toBe(
      '/shop?category=' + p.category,
    )
  const cards = screen.getAllByRole('article')
  expect(cards).toHaveLength(4)
  expect(within(cards[0]).getByText('$12.37')).toBeTruthy()
  expect(within(cards[3]).queryByRole('button', { name: /Quick add/ })).toBeNull()
  expect(screen.getByRole('link', { name: /About us/i }).getAttribute('href')).toBe('/about')
})
