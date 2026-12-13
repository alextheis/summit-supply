import { useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import ridgeHiker from '../../assets/brand/ridge-hiker.webp'
import './contact.css'

const channels = [
  ['Email', 'support@summitsupply.example', 'M3 5h18v14H3z M3 5l9 8 9-8'],
  ['Phone', '(303) 555-0148', 'M5 3h4l2 5-3 2q2 4 6 6l2-3 5 2v4q0 3-5 2A19 19 0 0 1 3 8Q2 3 5 3Z'],
  ['Hours', 'Mon–Fri, 8 AM–6 PM MT', 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 3'],
]
const questions = [
  [
    'shipping',
    'How much does shipping cost and when will my order arrive?',
    'We ship within the US. Standard delivery takes five business days and costs $7, or is free when your merchandise subtotal is $100 or more. Express delivery takes two business days and always costs $15. Count from the day after purchase, skipping Saturdays and Sundays. Weekday holidays count.',
  ],
  [
    'returns',
    'How do returns and exchanges work?',
    'Our demo policy allows returns or exchanges of unused gear within 30 days of delivery. Keep the tags and your order confirmation. This simulation cannot issue refunds or process exchanges.',
  ],
  [
    'sizing',
    'How do I choose the right size?',
    'Open the product page to see available sizes. Choose your usual size and allow room for layers under a shell or hiking socks inside boots. Unavailable sizes are disabled.',
  ],
  [
    'changes',
    'Can I change or cancel an order?',
    'You can change quantities or remove gear in your cart and edit delivery details during review. Once placed, demo orders cannot be changed or canceled. No payment is taken.',
  ],
  [
    'availability',
    'How do I check product availability?',
    'Check the stock count on the product page. For apparel and footwear, select a size to see how many are left. Adding gear to your cart does not reserve it.',
  ],
  [
    'care',
    'How should I care for my gear?',
    'Follow the care label for each item. Brush off dirt after a trip and let gear dry completely before storing it in a cool, dry place.',
  ],
]
const labels = {
  fullName: 'Full name',
  email: 'Email address',
  category: 'Inquiry category',
  order: 'Order confirmation number (optional)',
  message: 'Message',
}
type Field = keyof typeof labels
const fields = Object.keys(labels) as Field[]
type Errors = Partial<Record<Field, string>>

function ContactForm() {
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone] = useState(false)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    // Uncontrolled fields have IDs for labels but no names for browser serialization.
    const input = (field: Field) =>
      form.elements.namedItem(field) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    const invalid: Errors = {}
    if (!input('fullName').value.trim()) invalid.fullName = 'Enter your full name.'
    if (!/^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/.test(input('email').value.trim()))
      invalid.email = 'Enter a valid email address.'
    if (!input('category').value) invalid.category = 'Choose an inquiry category.'
    const order = input('order').value.trim()
    if (order && !/^SS-\d{4}-[A-Z0-9]{6}$/i.test(order))
      invalid.order = 'Use the format SS-2026-8F4K2M or leave this blank.'
    if (!input('message').value.trim()) invalid.message = 'Enter a message.'
    setErrors(invalid)
    const first = fields.find((field) => invalid[field])
    if (first) {
      input(first).focus()
      return
    }
    form.reset()
    setDone(true)
  }
  return (
    <section className="inquiry">
      <h2>Contact us</h2>
      <p className="demo-note">
        <span aria-hidden="true">ⓘ</span> Demo only. Use fictional details. Your message won’t be
        sent or saved.
      </p>
      <form
        onSubmit={submit}
        noValidate
        autoComplete="off"
        onChange={(event) => {
          setDone(false)
          const id = event.target.id as Field
          if (errors[id]) setErrors({ ...errors, [id]: undefined })
        }}
      >
        {fields.map((id) => {
          const props = {
            id,
            required: id !== 'order',
            'aria-invalid': !!errors[id],
            'aria-describedby': errors[id] ? id + '-error' : undefined,
          }
          return (
            <div key={id} className={id === 'message' ? 'full-field' : undefined}>
              <label htmlFor={id}>{labels[id]}</label>
              {id === 'category' ? (
                <select {...props} defaultValue="">
                  <option value="" disabled>
                    Select a category
                  </option>
                  {[
                    'Shipping',
                    'Returns and exchanges',
                    'Sizing',
                    'Order changes',
                    'Product availability',
                    'Equipment care',
                    'Other',
                  ].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              ) : id === 'message' ? (
                <textarea {...props} rows={5} maxLength={2000} />
              ) : (
                <input
                  {...props}
                  type={id === 'email' ? 'email' : 'text'}
                  maxLength={id === 'order' ? 32 : 254}
                  placeholder={id === 'order' ? 'SS-2026-8F4K2M' : undefined}
                />
              )}
              {errors[id] && (
                <span id={id + '-error'} role="alert">
                  {errors[id]}
                </span>
              )}
            </div>
          )
        })}
        <button className="primary" type="submit">
          Simulate submission
        </button>
        {done && <p role="status">Simulation complete. Your message was not sent or saved.</p>}
      </form>
    </section>
  )
}

export function Contact() {
  const { hash } = useLocation()
  return (
    <>
      <section className="contact-banner">
        <img
          src={ridgeHiker}
          alt="A lone hiker on a sunlit rocky ridge beneath snow-covered peaks"
          fetchPriority="high"
        />
        <div className="wrap">
          <h1>How can we help?</h1>
        </div>
      </section>
      <div className="wrap support-content">
        <div className="channels">
          {channels.map(([label, value, path]) => (
            <div key={label}>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                <path d={path} />
              </svg>
              <h2>{label}</h2>
              <p>{value}</p>
            </div>
          ))}
        </div>
        <p className="fictional">Fictional support details · Boulder, Colorado</p>
        <ContactForm />
        <section className="answers">
          <h2>Frequently asked questions</h2>
          {questions.map(([id, title, answer]) => (
            <details key={id + hash} id={id} open={hash === '#' + id}>
              <summary>{title}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>
      </div>
    </>
  )
}
