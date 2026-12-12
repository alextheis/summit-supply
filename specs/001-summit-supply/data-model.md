# Summit Supply | Relational data model

Decision 3 · Option B approved in prompt 49 · December 12, 2026

The eight tables and the use of variants for all stock are approved. Alexander Theis approved the columns, types, constraints and checkout design in prompt 50. See the REST contracts for retry behavior.

## Approved columns

Each table has an INTEGER primary key named id. Columns are required unless marked optional. Foreign keys reference the named table’s id. Use INTEGER for IDs, quantities, flags, ranks and USD cents. Other fields use TEXT, including ZIP codes, phone numbers, ISO dates and UTC timestamps.

| Table | Columns beyond id | Relationships and constraints |
|---|---|---|
| CATEGORY | name | Unique name |
| PRODUCT | category_id, name, description, price_cents, image_path, specifications_json, featured_rank (optional) | category_id → CATEGORY. Nonnegative price. Local image and display-only product details. |
| PRODUCT_VARIANT | product_id, size_code, stock | product_id → PRODUCT. Unique (product_id, size_code). Nonnegative integer stock. |
| CUSTOMER | full_name, email, phone | Synthetic guest details. Email may repeat. |
| SHIPPING_INFO | street, apartment (optional), city, state, zip, method, estimated_delivery_date | US addresses. Standard or express. |
| PAYMENT_INFO | mock_reference, demo_method | Unique mock reference. Only approved demo method codes. Derive the masked label from the code. No card number or CVV. |
| CUSTOMER_ORDER | customer_id, shipping_info_id, payment_info_id, confirmation_number, submission_key, created_at, status, subtotal_cents, shipping_cents, total_cents | Foreign keys to CUSTOMER, SHIPPING_INFO and PAYMENT_INFO respectively. Unique shipping and payment IDs, confirmation number and submission key. Status defaults to New. Nonnegative amounts. Total equals subtotal plus shipping. |
| CUSTOMER_ORDER_LINE_ITEM | order_id, variant_id, product_name, size_code, unit_price_cents, quantity | order_id → CUSTOMER_ORDER, variant_id → PRODUCT_VARIANT. Unique (order_id, variant_id). Positive integer quantity and nonnegative price. Snapshot name, size and unit price at purchase. |

## Integrity rules

- FR-02, FR-11, FR-23. Seed 12 unsized products with one DEFAULT variant each, four apparel products with four sizes each and four footwear products with five sizes each. The 48 rows represent 285 units. Hide DEFAULT in the UI. Derive product totals from variants.
- FR-06–09, FR-12. Enable foreign keys on every connection. Require integer storage for quantities and cents. Check order-line sums, shipping and at least one line in the order service. Deduct each quantity only if sufficient stock remains. Roll back every write on any failed line.
- FR-08, FR-13–15. Preserve guest details per checkout without matching customers by email. Use the stored purchase price for historical receipts. A new catalog price requires renewed review before purchase.
- FR-22. The submission key identifies one purchase across retries. Resolve duplicate submissions before any second deduction. See the REST contracts and plan decisions 4–5.
