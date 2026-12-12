import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCart, shipping } from '../cart/Cart'
import { Destination, Receipt, Summary } from '../confirmation/Receipt'
import { money } from '../../api/inventory'
import {
  orderRequest,
  OrderError,
  pendingKey,
  type Address,
  type Customer,
  type Quote,
  type Method,
  type ReceiptData,
} from '../../api/orders'
import './checkout.css'

const steps = ['Information', 'Shipping', 'Payment', 'Review']
const states =
  'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(
    ' ',
  )
const cards = {
  visa_4242: 'Visa •••• 4242 · Approved',
  mastercard_5555: 'Mastercard •••• 5555 · Approved',
  visa_0002: 'Visa •••• 0002 · Decline',
  mastercard_9999: 'Mastercard •••• 9999 · Processing error',
}
type Info = Customer & Address
const labels: Info = {
  full_name: 'Full name',
  email: 'Email',
  phone: 'US phone',
  street: 'Street address',
  apartment: 'Apartment or suite (optional)',
  city: 'City',
  state: 'State',
  zip: 'ZIP code',
}
const fields = Object.keys(labels) as (keyof Info)[]
const demo: Info = {
  full_name: 'Alex Morgan',
  email: 'alex@example.com',
  phone: '(614) 555-0123',
  street: '123 Trail Lane',
  apartment: '',
  city: 'Columbus',
  state: 'OH',
  zip: '43215',
}
function formatPhone(value: string) {
  const n = value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '')
  return n.length === 10 ? '(' + n.slice(0, 3) + ') ' + n.slice(3, 6) + '-' + n.slice(6) : value
}
function validate(info: Info) {
  const errors: Partial<Info> = {}
  for (const k of fields)
    if (k !== 'apartment' && !info[k].trim())
      errors[k] = 'Enter your ' + labels[k].toLowerCase() + '.'
  if (!/^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/.test(info.email.trim()))
    errors.email = 'Enter a valid email address.'
  if (!/^\(\d{3}\) \d{3}-\d{4}$/.test(info.phone))
    errors.phone = 'Enter a 10-digit US phone number.'
  if (!/^\d{5}(-\d{4})?$/.test(info.zip.trim())) errors.zip = 'Use 12345 or 12345-6789.'
  if (!states.includes(info.state)) errors.state = 'Choose a US state.'
  return errors
}

export function Checkout({ refresh }: { refresh: () => void }) {
  const cart = useCart()
  const [step, setStep] = useState(0)
  const [info, setInfo] = useState<Info>(
    () => Object.fromEntries(fields.map((k) => [k, ''])) as Info,
  )
  const [errors, setErrors] = useState<Partial<Info>>({})
  const [method, setMethod] = useState<Method>('standard')
  const [card, setCard] = useState<keyof typeof cards>('visa_4242')
  const [review, setReview] = useState<Quote>()
  const [receipt, setReceipt] = useState<ReceiptData>()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState(() => sessionStorage.getItem(pendingKey))
  const lock = useRef(false)
  const { full_name, email, phone, ...address } = info
  const cost = method === 'express' ? 1500 : shipping(cart.subtotal)
  const estimate: Quote = {
    subtotal_cents: cart.subtotal,
    shipping_cents: cost,
    total_cents: cart.subtotal + cost,
    items: cart.items.map(({ p, v, qty }) => ({
      variant_id: v.id,
      quantity: qty,
      unit_price_cents: p.price_cents,
      product_name: p.name,
      size_code: v.size_code,
      image_path: p.image_path,
      line_total_cents: qty * p.price_cents,
    })),
  }
  useEffect(() => {
    document.documentElement.scrollTop = 0
  }, [step, receipt, message])
  if (receipt) return <Receipt data={receipt} />
  if (!cart.items.length || cart.items.length !== Object.keys(cart.lines).length)
    return (
      <Link to="/cart" className="under">
        Return to cart
      </Link>
    )
  function go(n: number) {
    setStep(n)
    setMessage('')
    setReview(undefined)
  }
  function clearKey() {
    sessionStorage.removeItem(pendingKey)
    setPending(null)
  }
  async function next() {
    if (lock.current) return
    if (step === 0) {
      const invalid = validate(info)
      setErrors(invalid)
      if (Object.keys(invalid).length) return
    }
    if (step < 2) {
      go(step + 1)
      return
    }
    lock.current = true
    setBusy(true)
    setMessage('')
    try {
      if (step === 2) {
        const items = estimate.items.map(({ variant_id, quantity }) => ({ variant_id, quantity }))
        const result = await orderRequest<Quote>({ items, shipping_method: method })
        const missing = result.items.find((i) => i.quantity > (i.available ?? 0))
        if (missing && !pending) {
          refresh()
          setMessage(
            missing.product_name +
              (missing.size_code === 'DEFAULT' ? '' : ' · ' + missing.size_code) +
              ' has only ' +
              missing.available +
              ' available. Update your cart.',
          )
          return
        }
        setReview(result)
        setStep(3)
        return
      }
      if (!review) return
      const key = pending ?? crypto.randomUUID()
      sessionStorage.setItem(pendingKey, key)
      setPending(key)
      const items = review.items.map((i) => ({
        variant_id: i.variant_id,
        quantity: i.quantity,
        reviewed_unit_price_cents: i.unit_price_cents,
      }))
      const result = await orderRequest<ReceiptData>(
        {
          items,
          customer: { full_name, email, phone },
          shipping_address: address,
          shipping_method: method,
          demo_method: card,
        },
        key,
      )
      clearKey()
      setReceipt(result)
      for (const item of items) cart.change({ id: item.variant_id, qty: 0 })
      cart.setRemoved(null)
      refresh()
    } catch (error) {
      if (error instanceof OrderError) {
        if (step === 3 && error.code !== 'KEY_REUSED' && error.code !== 'DATABASE_BUSY') clearKey()
        if (error.code === 'PRICE_CHANGED') setReview(error.details)
        if (error.code === 'STOCK_CHANGED' || error.code === 'PRICE_CHANGED') refresh()
        setMessage(error.message)
      } else
        setMessage(
          step === 3
            ? 'Order status uncertain. Retry the same order to avoid a duplicate.'
            : 'Cannot reach the order service. Try again.',
        )
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  const revised =
    review?.items.filter(
      (i) =>
        i.reviewed_unit_price_cents !== undefined &&
        i.reviewed_unit_price_cents !== i.unit_price_cents,
    ) ?? []
  return (
    <div className="checkout-layout">
      <section>
        <ol>
          {steps.map((label, i) => (
            <li key={label} aria-current={step === i ? 'step' : undefined}>
              {label}
            </li>
          ))}
        </ol>
        <small>Simulated checkout · Use demo data only · US delivery</small>
        <h1>{steps[step]}</h1>
        {pending && !busy && (
          <p className="notice">
            An earlier order may have completed. Retry only with the original details.{' '}
            <button
              className="under"
              onClick={() => {
                if (
                  window.confirm(
                    'Starting a separate purchase may duplicate an earlier order. Start a new purchase?',
                  )
                ) {
                  clearKey()
                  go(0)
                }
              }}
            >
              Start a separate purchase
            </button>
          </p>
        )}
        {message && (
          <p role="alert">
            {message}{' '}
            <Link to="/cart" className="under">
              Edit cart
            </Link>
          </p>
        )}
        {revised.map((i) => (
          <p key={i.variant_id} className="notice">
            {i.product_name} · {money(i.reviewed_unit_price_cents!)} → {money(i.unit_price_cents)}
          </p>
        ))}
        <form
          noValidate
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault()
            void next()
          }}
        >
          <fieldset disabled={busy}>
            {step === 0 ? (
              <>
                <button
                  type="button"
                  className="under"
                  onClick={() => {
                    setInfo(demo)
                    setCard('visa_4242')
                    setErrors({})
                  }}
                >
                  Fill Demo Data
                </button>
                <div className="infofields">
                  {fields.map((k) => {
                    const props = {
                      id: k,
                      value: info[k],
                      'aria-invalid': !!errors[k],
                      'aria-describedby': errors[k] ? k + '-error' : undefined,
                      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
                        setInfo({
                          ...info,
                          [k]: k === 'phone' ? formatPhone(e.target.value) : e.target.value,
                        })
                        setErrors({ ...errors, [k]: undefined })
                      },
                    }
                    return (
                      <div key={k}>
                        <label htmlFor={k}>{labels[k]}</label>
                        {k === 'state' ? (
                          <select {...props}>
                            <option value="">Choose state</option>
                            {states.map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            {...props}
                            type={k === 'phone' ? 'tel' : k === 'email' ? 'email' : 'text'}
                            maxLength={
                              k === 'street'
                                ? 120
                                : k === 'apartment'
                                  ? 60
                                  : k === 'city'
                                    ? 80
                                    : k === 'full_name'
                                      ? 100
                                      : 254
                            }
                          />
                        )}
                        {errors[k] && (
                          <small id={k + '-error'} role="alert">
                            {errors[k]}
                          </small>
                        )}
                      </div>
                    )
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="row">
                  <h2>Deliver to</h2>
                  <button type="button" className="under" onClick={() => go(0)}>
                    Edit
                  </button>
                </div>
                <Destination name={full_name} address={address} />
                {step === 1 ? (
                  <>
                    <h2>Delivery method</h2>
                    {(['standard', 'express'] as const).map((m) => (
                      <label className="choice" key={m}>
                        <input
                          type="radio"
                          name="shipping"
                          checked={method === m}
                          onChange={() => setMethod(m)}
                        />
                        <span>
                          {m === 'standard' ? 'Standard' : 'Express'}
                          <small>{m === 'standard' ? 5 : 2} business days</small>
                        </span>
                        {m === 'express' ? '$15.00' : shipping(cart.subtotal) ? '$7.00' : 'Free'}
                      </label>
                    ))}
                  </>
                ) : (
                  <>
                    <div className="row">
                      <h2>{method === 'standard' ? 'Standard' : 'Express'} delivery</h2>
                      <button type="button" className="under" onClick={() => go(1)}>
                        Edit shipping
                      </button>
                    </div>
                    {step === 2 ? (
                      <>
                        <h2>Choose a demo card</h2>
                        {(Object.keys(cards) as (keyof typeof cards)[]).map((c) => (
                          <label key={c} className="choice">
                            <input
                              type="radio"
                              name="card"
                              checked={card === c}
                              onChange={() => setCard(c)}
                            />
                            {cards[c]}
                          </label>
                        ))}
                      </>
                    ) : (
                      <>
                        <div className="row">
                          <h2>Payment</h2>
                          <button type="button" className="under" onClick={() => go(2)}>
                            Edit payment
                          </button>
                        </div>
                        <p>{cards[card]}</p>
                        <p>
                          {email} · {phone}
                        </p>
                        <h2>Order total {money(review!.total_cents)}</h2>
                      </>
                    )}
                  </>
                )}
              </>
            )}
            <div className="row controls">
              {step ? (
                <button type="button" className="under" onClick={() => go(step - 1)}>
                  Back
                </button>
              ) : (
                <Link to="/cart" className="under">
                  Cart
                </Link>
              )}
              <button className="primary" type="submit">
                {busy
                  ? 'Processing…'
                  : [
                      'Continue to shipping',
                      'Continue to payment',
                      'Review order',
                      pending
                        ? 'Retry original order'
                        : revised.length
                          ? 'Confirm revised order'
                          : 'Place order',
                    ][step]}
              </button>
            </div>
          </fieldset>
        </form>
      </section>
      <Summary quote={review ?? estimate} />
    </div>
  )
}
