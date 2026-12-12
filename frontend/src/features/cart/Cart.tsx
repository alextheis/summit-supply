import { pendingKey } from '../../api/orders'
import { createContext, useContext, useEffect, useReducer, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { money, type Product, type Variant } from '../../api/inventory'
import { Drawer } from '../../components/ui/Drawer'

type Lines = Record<number, number>
type Change = { id: number; qty: number }
const KEY = 'summit.cart.v1'
export function cartReducer(lines: Lines, { id, qty }: Change) {
  const next = { ...lines }
  if (qty === 0) delete next[id]
  else if (Number.isSafeInteger(qty) && qty > 0) next[id] = qty
  return next
}
export function shipping(subtotal: number) {
  return subtotal >= 10000 ? 0 : 700
}

function restore(): Lines {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return Object.fromEntries(
      Object.entries(saved).filter(
        ([id, n]) => /^\d+$/.test(id) && typeof n === 'number' && Number.isSafeInteger(n) && n > 0,
      ),
    ) as Lines
  } catch {
    return {}
  }
}

function useCartState(products: Product[]) {
  const [lines, change] = useReducer(cartReducer, {}, restore)
  const [open, setOpen] = useState(false)
  const [removed, setRemoved] = useState<Change | null>(null)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines))
    } catch {
      /* keep cart in memory */
    }
  }, [lines])
  const items = products.flatMap((p) =>
    p.variants.filter((v) => lines[v.id]).map((v) => ({ p, v, qty: lines[v.id] })),
  )
  const subtotal = items.reduce((sum, i) => sum + i.p.price_cents * i.qty, 0)
  function add(v: Variant, amount = 1) {
    const qty = (lines[v.id] ?? 0) + amount
    if (qty > v.stock) return
    change({ id: v.id, qty })
    setRemoved(null)
    setOpen(true)
  }
  const count = Object.values(lines).reduce((a, b) => a + b, 0)
  return { items, lines, change, open, setOpen, removed, setRemoved, subtotal, add, count }
}
const Context = createContext<ReturnType<typeof useCartState> | null>(null)
export const useCart = () => useContext(Context)!
export function CartProvider({ products, children }: { products: Product[]; children: ReactNode }) {
  const cart = useCartState(products)
  return (
    <Context.Provider value={cart}>
      {children}
      {cart.open && (
        <Drawer title={'Your cart (' + cart.count + ')'} close={() => cart.setOpen(false)}>
          <Cart mini />
        </Drawer>
      )}
    </Context.Provider>
  )
}

export function Cart({ mini = false }: { mini?: boolean }) {
  const { items, lines, subtotal, removed, setRemoved, change, setOpen } = useCart()
  const missing = Object.keys(lines)
    .map(Number)
    .filter((id) => !items.some((i) => i.v.id === id))
  const close = () => setOpen(false)
  return (
    <div className="cartbody">
      {!mini && <h1>Your cart</h1>}
      {removed && (
        <p role="status">
          Item removed.{' '}
          <button
            className="under"
            onClick={() => {
              change(removed)
              setRemoved(null)
            }}
          >
            Undo
          </button>
        </p>
      )}
      {missing.map((id) => (
        <p key={id}>
          Unavailable item{' '}
          <button className="under" onClick={() => change({ id, qty: 0 })}>
            Remove
          </button>
        </p>
      ))}
      {!items.length ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <div>
            {subtotal >= 10000
              ? 'You qualify for free standard shipping.'
              : money(10000 - subtotal) + ' away from free standard shipping.'}
            <progress aria-label="Free shipping" max="10000" value={Math.min(10000, subtotal)} />
          </div>
          {items.map(({ p, v, qty }) => (
            <div className="line" key={v.id}>
              <img src={p.image_path} alt="" />
              <div>
                <strong>{p.name}</strong>
                {v.size_code !== 'DEFAULT' && <p>Size {v.size_code}</p>}
                <p>{money(p.price_cents)} each</p>
                {qty > v.stock && <p role="alert">Only {v.stock} available. Update your cart.</p>}
                <div className="flex items-center gap-3 mt-2">
                  <button
                    aria-label="Decrease quantity"
                    disabled={qty === 1}
                    onClick={() => change({ id: v.id, qty: qty - 1 })}
                  >
                    −
                  </button>
                  {qty}
                  <button
                    aria-label="Increase quantity"
                    disabled={qty >= v.stock}
                    onClick={() => change({ id: v.id, qty: qty + 1 })}
                  >
                    +
                  </button>
                  <button
                    className="under"
                    onClick={() => {
                      setRemoved({ id: v.id, qty })
                      change({ id: v.id, qty: 0 })
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
              <b>{money(p.price_cents * qty)}</b>
            </div>
          ))}
          <div className="row">
            Subtotal <span>{money(subtotal)}</span>
          </div>
          <div className="row">
            Standard shipping <span>{shipping(subtotal) ? money(700) : 'Free'}</span>
          </div>
          <div className="row">
            <strong>Estimated total</strong>
            <strong>{money(subtotal + shipping(subtotal))}</strong>
          </div>
          {mini ? (
            <Link className="primary" to="/cart" onClick={close}>
              View cart
            </Link>
          ) : missing.length ||
            (items.some((i) => i.qty > i.v.stock) && !sessionStorage.getItem(pendingKey)) ? (
            <button disabled className="primary">
              Update cart to check out
            </button>
          ) : (
            <Link className="primary" to="/checkout">
              Checkout
            </Link>
          )}
        </>
      )}
      <Link className="under" to="/shop" onClick={close}>
        Continue shopping
      </Link>
    </div>
  )
}
