import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { Contact } from './Contact'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
function openContact(hash = '') {
  render(
    <MemoryRouter initialEntries={['/contact' + hash]}>
      <Contact />
    </MemoryRouter>,
  )
}
const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Simulate submission' }))
const fill = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
it.each(['shipping', 'sizing'])('opens the %s FAQ from a homepage link', (id) => {
  openContact('#' + id)
  expect(document.querySelectorAll('details')).toHaveLength(6)
  expect(document.getElementById(id)?.hasAttribute('open')).toBe(true)
})
it('rejects blank fields, malformed email and invalid order number', () => {
  openContact()
  fill(/Full name/, '   ')
  fill(/Email address/, 'invalid')
  fill(/Order confirmation/, 'incorrect')
  submit()
  expect(screen.getAllByRole('alert')).toHaveLength(5)
  expect(document.activeElement).toBe(screen.getByLabelText(/Full name/))
})
it.each(['', 'SS-2026-8F4K2M'])(
  'clears the form without requests or storage for order "%s"',
  (order) => {
    openContact()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const storage = vi.spyOn(Storage.prototype, 'setItem')
    const xhr = vi.spyOn(XMLHttpRequest.prototype, 'send')
    fill(/Full name/, 'Alex Morgan')
    fill(/Email address/, 'alex@example.com')
    fill(/Inquiry category/, 'Shipping')
    fill(/Order confirmation/, order)
    fill(/Message/, 'When does shipping begin?')
    submit()
    expect(screen.getByRole('status').textContent).toContain('not sent or saved')
    for (const field of document.querySelectorAll('input,select,textarea'))
      expect((field as HTMLInputElement).value).toBe('')
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(xhr).not.toHaveBeenCalled()
    expect(storage).not.toHaveBeenCalled()
  },
)
