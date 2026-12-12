# Summit Supply | Versioned REST contracts

Phase 3 decision 4 · Option B approved in prompt 51 · JSON requests and responses. Monetary values are integer USD cents. Local inventory uses http://localhost:8001 and orders use http://localhost:8002. Each service provides Swagger UI at /docs.

| Service | Method and path | Behavior |
|---|---|---|
| Inventory | GET /api/v1/products | List all products or filter with optional case-insensitive name substring. Return 200 with an empty list for no matches. |
| Inventory | GET /api/v1/products/{id} | Return product details and variants or 404 for unknown ID. |
| Orders | POST /api/v1/orders/preview | Accept variant IDs, quantities and shipping method. Return 200 with current line prices, availability and totals. No writes or reservations. |
| Orders | POST /api/v1/orders | Accept preview inputs, reviewed prices, synthetic contact and address, demo method and Idempotency-Key header. Return 201 with the FR-14 receipt on success. |

Product responses include name, description, category, price, local image path, specifications, featured rank, total units and variants with IDs, sizes and stock. The browser can filter and sort the 20 products locally.

## Checkout behavior

Preview does not guarantee availability. At submission, check for a previously completed purchase with the same key before checking current stock. An identical retry returns the original confirmation and receipt with 200. Reject changed purchase details under a completed key with 409. A unique database constraint protects against racing submissions. Compare requests using persisted purchase details.

For a new purchase, recalculate all amounts and verify stock. Treat reviewed prices only as change detectors. On a price change return 409 with old and current prices and revised totals. Require explicit reconfirmation. On insufficient stock return 409 with the affected variant and available units. Neither outcome changes the database. Use a new key for a revised purchase and reuse the same key after an uncertain network outcome.

Use a consistent error body with code, message and optional details. Distinguish invalid fields and simulated declines (422), temporary processing failures (503) and stock or price conflicts (409). Preserve the cart on failure. Never accept raw card credentials.

## Concurrency acceptance criteria

- Same key and same purchase, including a retry after a lost response. One creation (201), replay with the same confirmation (200), one stock deduction.
- Same completed key and different purchase. Reject with 409 and preserve the original order.
- Different keys competing for one remaining unit. One 201 and one 409 stock conflict. No partial writes for the rejected order.
- SQLite remains busy beyond the bounded wait. Return 503 with a retryable busy error. Preserve the cart and retry the same purchase with its original key. Reserve stock conflicts for actual availability failures.

## Payload conventions

Use snake_case JSON. Product list returns an array of product objects. Each product includes id, name, category, description, price_cents, image_path, specifications, featured_rank and stock plus variants with id, size_code and stock.

Preview accepts items with variant_id and quantity plus shipping_method (standard or express). Return priced items with unit_price_cents, available units and line_total_cents plus subtotal_cents, shipping_cents and total_cents. Submission adds reviewed_unit_price_cents per item, customer (full_name, email, phone), shipping_address (street, optional apartment, city, state, zip) and demo_method. Use the four FR-13 demo scenarios only.

The receipt includes the priced items with product names, image paths and sizes, totals, confirmation_number, created_at, shipping_address, shipping_method, estimated_delivery_date and masked_payment_method. Errors carry code and message plus field or variant details where relevant.
