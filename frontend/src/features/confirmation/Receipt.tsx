import { Link } from 'react-router-dom'
import type { Address, Quote, ReceiptData } from '../../api/orders'
import { money } from '../../api/inventory'

export function Destination({ name, address: a }: { name: string; address: Address }) {
  return (
    <p>
      {name}
      <br />
      {a.street} {a.apartment}
      <br />
      {a.city}, {a.state} {a.zip}
    </p>
  )
}
export function Summary({ quote: q }: { quote: Quote }) {
  return (
    <aside className="bill">
      <details open={typeof matchMedia === 'undefined' || matchMedia('(min-width: 801px)').matches}>
        <summary>
          Order summary <b>{money(q.total_cents)}</b>
        </summary>
        {q.items.map((i) => (
          <div className="billitem" key={i.variant_id}>
            <img src={i.image_path} alt="" />
            <div>
              <strong>{i.product_name}</strong>
              {i.size_code !== 'DEFAULT' && <p>Size {i.size_code}</p>}
              <div className="row">
                <span>
                  Qty {i.quantity} × {money(i.unit_price_cents)}
                </span>
                <span>{money(i.line_total_cents)}</span>
              </div>
            </div>
          </div>
        ))}
        <div className="row">
          Subtotal <span>{money(q.subtotal_cents)}</span>
        </div>
        <div className="row">
          Shipping <span>{q.shipping_cents ? money(q.shipping_cents) : 'Free'}</span>
        </div>
        <strong className="row grand">
          Total <span>{money(q.total_cents)}</span>
        </strong>
      </details>
    </aside>
  )
}
export function Receipt({ data: r }: { data: ReceiptData }) {
  return (
    <div className="checkout-layout receipt">
      <section>
        <h1>✓ Order confirmed</h1>
        <p>Demo order · No payment taken</p>
        <strong>{r.confirmation_number}</strong>
        <p>
          {new Date(r.created_at).toLocaleString('en-US', {
            dateStyle: 'medium',
            timeStyle: 'short',
            timeZone: 'America/New_York',
          })}{' '}
          ET
        </p>
        <h2>Shipping address</h2>
        <Destination name={r.full_name} address={r.shipping_address} />
        <p>
          <strong>{r.shipping_method === 'standard' ? 'Standard' : 'Express'} delivery</strong> ·
          Estimated{' '}
          {new Date(r.estimated_delivery_date + 'T12:00:00').toLocaleDateString('en-US', {
            dateStyle: 'medium',
          })}
        </p>
        <h2>Payment</h2>
        <p>{r.masked_payment_method}</p>
        <div className="row controls">
          <Link className="primary" to="/shop">
            Continue shopping
          </Link>
          <button
            className="under"
            onClick={() => {
              const d = document.querySelector('.bill details') as HTMLDetailsElement
              const open = d.open
              d.open = true
              window.print()
              d.open = open
            }}
          >
            Print / Save as PDF
          </button>
        </div>
      </section>
      <Summary quote={r} />
    </div>
  )
}
