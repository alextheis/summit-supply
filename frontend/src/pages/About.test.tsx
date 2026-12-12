import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import { About } from './About'
it('presents the fictional team, strategy, values and shop link', () => {
  render(
    <MemoryRouter>
      <About />
    </MemoryRouter>,
  )
  for (const name of [
    'Born in the Mountains.',
    'Our Story',
    'Our Mission',
    'Our Vision',
    'Our Strategy',
    'Our Commitment',
    'Quality',
    'Innovation',
    'Sustainability',
    'Adventure',
    'Meet the Team',
  ]) {
    expect(screen.getByRole('heading', { name })).toBeTruthy()
  }
  expect(screen.getByText(/leadership team are fictional/)).toBeTruthy()
  expect(screen.getAllByRole('article')).toHaveLength(4)
  for (const name of ['Ethan Mercer', 'Claire Bennett', 'Marcus Hayes', 'Maya Chen']) {
    expect(screen.getByRole('img', { name }).getAttribute('src')).toMatch(/^\/.*\.webp$/)
  }
  expect(screen.getByRole('link', { name: 'Shop gear' }).getAttribute('href')).toBe('/shop')
})
