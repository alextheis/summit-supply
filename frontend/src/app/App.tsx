import { Link, NavLink, Route, Routes } from 'react-router-dom'

const pages = [['/', 'Home'], ['/shop', 'Shop'], ['/about', 'About Us'], ['/contact', 'Contact Us'], ['/cart', 'Cart']]

export function App() {
  return <div className="flex min-h-dvh flex-col bg-[#f7f5eb] text-[#163b2e]">
    <header className="border-b border-black/15">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-6">
        <Link to="/" className="flex items-center gap-2 text-xl font-black tracking-tight">
          <svg width="42" height="30" viewBox="0 0 42 30" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3">
            <circle cx="33" cy="7" r="5" fill="#bc5123" stroke="none"/>
            <path d="M2 27 16 4l14 23H2ZM14 27l12-16 13 16H26"/>
          </svg>
          SUMMIT SUPPLY
        </Link>
        <nav className="flex flex-wrap gap-x-4 gap-y-3 text-sm font-semibold">
          {pages.map(([url,label]) => <NavLink key={url} to={url} end
            className="py-1 hover:underline aria-[current=page]:border-b-2 aria-[current=page]:border-[#bc5123]">{label}</NavLink>)}
        </nav>
      </div>
    </header>
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-20">
      <p className="mb-4 text-xs font-bold uppercase tracking-widest text-[#963f19]">Development preview</p>
      <Routes>
        {pages.map(([url,label]) => <Route key={url} path={url} element={
          <h1 className="text-5xl font-bold tracking-tight">{url === '/' ? 'Summit Supply' : label}</h1>
        } />)}
        <Route path="*" element={<h1>Page not found</h1>} />
      </Routes>
      <p className="mt-5">Storefront features are under construction.</p>
    </main>
    <footer className="flex flex-wrap justify-between gap-4 bg-[#163b2e] p-6 text-sm text-white">
      <span>Summit Supply · Fictional retailer</span>
      <Link className="underline" to="/contact">Customer support</Link>
    </footer>
  </div>
}
