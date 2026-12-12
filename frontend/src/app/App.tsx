import { Checkout } from '../features/checkout/Checkout'
import {
  Link,
  NavLink,
  Route,
  Routes,
  useParams,
  useSearchParams,
  useLocation,
} from 'react-router-dom'
import { useEffect } from 'react'
import { useInventory, type Product } from '../api/inventory'
import { CartProvider, Cart, useCart } from '../features/cart/Cart'
import { Catalog } from '../features/catalog/Catalog'
import { Details } from '../features/product/Product'

function Header() {
  const { count, setOpen } = useCart()
  return (
    <>
      <div className="shipping">Free standard shipping on orders $100+</div>
      <header>
        <div className="wrap mast">
          <Link to="/" aria-label="Summit Supply home" className="brand">
            <svg viewBox="0 0 310 98" aria-hidden="true" fill="currentColor">
              <path d="M1 61 Q35 54 80 35 C87 32 99 42 108 38 L175 2 Q180 -1 185 3 L211 27 C217 32 226 21 233 26 Q268 48 309 57 Q267 53 231 30 C226 27 217 38 208 30 L182 7 Q180 5 177 7 L110 42 C100 46 88 36 81 39 Q36 57 1 61Z" />
              <text
                x="3"
                y="94"
                textLength="304"
                lengthAdjust="spacing"
                fontFamily="Arial, sans-serif"
                fontSize="23"
                fontWeight="400"
              >
                SUMMIT SUPPLY
              </text>
            </svg>
          </Link>
          <nav>
            <NavLink to="/">Home</NavLink>
            <NavLink to="/shop">Shop</NavLink>
            <NavLink to="/about">About Us</NavLink>
            <NavLink to="/contact">Contact Us</NavLink>
          </nav>
          <button className="bag" onClick={() => setOpen(true)}>
            <svg width="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" fill="none">
              <path d="M5 7H19L21 22H3ZM9 10V5a3 3 0 0 1 6 0v5" />
            </svg>
            Cart ({count})
          </button>
        </div>
      </header>
    </>
  )
}

function ProductRoute({ products }: { products: Product[] }) {
  const { id } = useParams()
  const [params] = useSearchParams()
  const product = products.find((p) => String(p.id) === id)
  return product ? (
    <Details key={id} p={product} products={products} size={params.get('size') ?? ''} />
  ) : (
    <Missing />
  )
}

function Missing() {
  return (
    <>
      <h1>Page not found</h1>
      <Link to="/shop" className="under">
        Back to shop
      </Link>
    </>
  )
}

export function App() {
  const { products, status, refresh } = useInventory()
  const { pathname } = useLocation()
  useEffect(() => {
    document.documentElement.scrollTop = 0
  }, [pathname])
  const catalog = <Catalog products={products} />
  return (
    <CartProvider products={products}>
      <div className={pathname === '/checkout' ? 'checkout-head' : undefined}>
        <Header />
      </div>
      <main className="wrap">
        {status === 'loading' ? (
          <div className="gear pt-10" aria-label="Loading inventory">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="photo animate-pulse" />
            ))}
          </div>
        ) : status === 'error' && !(pathname === '/checkout' && products.length) ? (
          <section role="alert" className="my-16">
            <h2>Inventory is temporarily unavailable.</h2>
            <button className="under" onClick={refresh}>
              Retry
            </button>
          </section>
        ) : (
          <Routes>
            <Route path="/" element={catalog} />
            <Route path="/shop" element={catalog} />
            <Route path="/shop/:id" element={<ProductRoute products={products} />} />
            <Route path="/checkout" element={<Checkout refresh={refresh} />} />
            <Route path="/cart" element={<Cart />} />
            <Route
              path="/about"
              element={
                <>
                  <h1>About Summit Supply</h1>
                  <p>
                    We’re a fictional outdoor retailer built around one goal: helping hikers and
                    campers find dependable equipment for their next trip.
                  </p>
                </>
              }
            />
            <Route
              path="/contact"
              element={
                <>
                  <h1>Contact us</h1>
                  <p>
                    Summit Supply is a demonstration store. Customer support is not yet available.
                  </p>
                </>
              }
            />
            <Route path="*" element={<Missing />} />
          </Routes>
        )}
      </main>
      <footer>
        <div className="wrap row">
          <span>Summit Supply · Fictional retailer</span>
          <Link to="/contact">Customer support</Link>
        </div>
      </footer>
    </CartProvider>
  )
}
