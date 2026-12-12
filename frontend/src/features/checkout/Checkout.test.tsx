import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import { CartProvider } from '../cart/Cart'
import { Checkout } from './Checkout'
it('validates required fields, fills synthetic data and preserves edits', () => {
  localStorage.setItem('summit.cart.v1', '{"1":1}')
  render(
    <MemoryRouter>
      <CartProvider
        products={[
          {
            id: 1,
            name: 'Pack',
            price_cents: 8999,
            stock: 1,
            variants: [{ id: 1, size_code: 'DEFAULT', stock: 1 }],
            category: 'Packs',
            description: '',
            specifications: {},
            featured_rank: null,
            image_path: '/products/1.webp',
          },
        ]}
      >
        <Checkout refresh={() => {}} />
      </CartProvider>
    </MemoryRouter>,
  )
  fireEvent.click(screen.getByText('Continue to shipping'))
  expect(screen.getByText('Enter your full name.')).toBeTruthy()
  fireEvent.click(screen.getByText('Fill Demo Data'))
  fireEvent.change(screen.getByLabelText('City'), { target: { value: 'Dublin' } })
  fireEvent.click(screen.getByText('Continue to shipping'))
  fireEvent.click(screen.getByText('Back'))
  expect(screen.getByDisplayValue('Dublin')).toBeTruthy()
  localStorage.clear()
})
