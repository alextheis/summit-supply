import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, test } from 'vitest'
import { App } from './App'

test('store navigation and footer remain available on a deep link', () => {
  render(
    <MemoryRouter initialEntries={['/shop']}>
      <App />
    </MemoryRouter>,
  )
  expect(
    within(screen.getByRole('banner'))
      .getByRole('link', { name: 'Summit Supply home' })
      .getAttribute('href'),
  ).toBe('/')
  expect(screen.getByRole('navigation')).toBeTruthy()
  expect(screen.getByRole('contentinfo')).toBeTruthy()
  expect(
    within(screen.getByRole('navigation'))
      .getByRole('link', { name: 'Shop' })
      .getAttribute('aria-current'),
  ).toBe('page')
})
