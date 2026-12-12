export type Address = {
  street: string
  apartment: string
  city: string
  state: string
  zip: string
}
export type Customer = { full_name: string; email: string; phone: string }
export type Method = 'standard' | 'express'
export type Line = {
  variant_id: number
  product_name: string
  size_code: string
  image_path: string
  quantity: number
  unit_price_cents: number
  line_total_cents: number
  available?: number
  reviewed_unit_price_cents?: number
}
export type Quote = {
  items: Line[]
  subtotal_cents: number
  shipping_cents: number
  total_cents: number
}
export type ReceiptData = Quote & {
  confirmation_number: string
  created_at: string
  shipping_address: Address
  full_name: string
  shipping_method: Method
  estimated_delivery_date: string
  masked_payment_method: string
}
export const pendingKey = 'summit.pending.v1'
export class OrderError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: Quote,
  ) {
    super(message)
  }
}
export async function orderRequest<T>(payload: object, key?: string): Promise<T> {
  const response = await fetch('/api/v1/orders' + (key ? '' : '/preview'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(key ? { 'Idempotency-Key': key } : {}) },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(12000),
  })
  const data = await response.json()
  if (!response.ok) {
    if (!data.code) throw new Error()
    throw new OrderError(data.code, data.message, data.details)
  }
  return data
}
