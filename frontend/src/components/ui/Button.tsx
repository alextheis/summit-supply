import type { ComponentProps } from 'react'

export function Button({type = 'button', className = '', ...props}: ComponentProps<'button'>) {
  return <button type={type} className={`rounded bg-[#173e30] px-5 py-3 font-semibold text-white hover:bg-[#235942] disabled:opacity-50 ${className}`} {...props} />
}
