# Summit Supply | Storefront specification
Feature 001-summit-supply · Version 1.0.0 approved by Alexander Theis (prompt 46) · December 12, 2026

Alexander Theis · CSE 5234 · Option 1. Source: exam pages 1–4 and docs/prompt-log.md entries 1–46.

## User scenarios and acceptance tests

### US1 · Find gear and manage a cart (P1)
A hiker needs a backpack within budget. Starting with a fresh catalog, filter Backpacks, search a displayed name and sort by price. Confirm the results, add an available pack, change quantity and reload. The same quantity and subtotal remain. Remove the last item and verify checkout is unavailable.

With stock counts of 0, 1, 3 and 4, verify the labels and that only the zero-stock item is disabled. In both price directions, verify sold-out items appear last. Enable the in-stock filter alongside search and category filters and verify only matching available items remain. Disable it and open a sold-out item. Verify recommendations exclude unavailable products and that no recommendations appear if all products are sold out.

For apparel and footwear, verify that adding requires an available size. Add two sizes of one product, reload and edit one line independently. Verify a sold-out size is disabled while another remains available. Backpacks, camping gear and accessories require no size selection.

Search for a term found only in a description and verify live results. Select two categories and confirm matches from either. Combine with inclusive price bounds and size. With the approved seed, filter by XL. Verify Alpine Fleece Jacket shows XL sold out (0) and 11 total, sorts with sold-out matches and disappears under In Stock Only. Switch to M and verify the fleece reappears with one medium left and 11 total. Clear the size filter and verify the status returns to in stock. Verify the count reflects distinct matching products. Check featured, alphabetical and price sorting with sold-out results last. Remove one filter tag, trigger an empty result and clear all filters to recover results. Repeat using the mobile filter drawer.

Open a product from its category, zoom the image, expand specifications and follow the breadcrumb back. Verify related products exclude the current item and belong to the same category. On a sized product, verify unavailable sizes are disabled. Select an available size and quantity, add it and check that the confirmation drawer shows the correct updated cart subtotal. Check standard shipping eligibility below and at $100 and repeat on mobile.

Open the mini cart from navigation and compare it with the full cart. Change quantities, remove and undo a line, and verify both views agree on sizes, quantities, item count and totals. At $75 show $25 remaining for free standard shipping. Using an isolated $100 test cart, show free standard shipping and a $100 standard total. Reopen the same browser profile and verify the cart persists. If stock has fallen, show an inline warning. Remove all items and check the empty state, Continue Shopping and unavailable checkout.

### US2 · Complete a purchase (P1)
A shopper selects two available items, fills synthetic details, chooses delivery and approves a simulated payment. Review shows the server-validated total. Submit once and check the confirmation against the database. After restarting both services, the order remains and each stock count has fallen by exactly the purchased quantity.

For a Friday, Saturday or Sunday purchase, verify that Monday counts as day one, express delivery falls on Tuesday and standard delivery falls on Friday. Verify weekday holidays count and the shipping FAQ agrees with FR-14.

Compare the receipt with the confirmed order, including sizes, purchase prices, shipping and total. Verify two successful orders receive distinct branded numbers matching their stored confirmations. Check that print preview includes the confirmation and all receipt details, saving as PDF works in a supported browser, and Continue Shopping returns to the shop with an empty cart.

Check the simulation notice and use Fill Demo Data once. Confirm synthetic details populate, then edit the address and navigate forward and back to verify edits survive. Accept both 12345 and 12345-6789 with an empty apartment field. Check missing required fields, malformed email, phone and ZIP, invalid state and non-US shipping. Verify inline errors in the browser and field-specific rejection of invalid direct order requests with no writes.

Verify Fill Demo Data selects an approved demo card. With available stock, try Visa •••• 0002 and Mastercard •••• 9999 in turn. Verify distinct decline and processing error messages, an intact cart and unchanged database after each attempt. Switch to an approved card and retry. Verify one order, one unique mock payment reference and one stock reduction per purchased line. Repeat with the other approved card on a fresh cart.

In isolated data, review a $99.99 item with $7 standard shipping ($106.99 total). Change its price to $100 before submission. Verify both prices appear, shipping becomes free and the revised total is $100. Verify no writes from the attempt and an editable cart. Reconfirm and verify one order at the current price. Repeat for a price decrease and require confirmation even when the total falls.

### US3 · Handle stale stock (P1)
Two sessions select the last unit and reach checkout review. Verify that both carts and both reviews leave stock unchanged. The second cart also includes another available item. Complete the first purchase, then submit the stale cart. Compare database state immediately before and after the second request. The shopper sees which item is unavailable. No second order, line, shipping record, payment reference or additional inventory change appears. The cart remains editable.

Repeat with the final medium jacket and an available large. Verify the first order records medium on its receipt and order line and leaves large stock unchanged. Reject the stale medium order even though large remains available.

### US4 · Explore the store and get help (P2)
On a phone and desktop, navigate from Home to About Us and Contact Us. Find the mission, strategy, fictional leaders and support instructions. Submit a simulated support request. The response makes clear no real message was sent.

At 390px and 1440px, verify Home displays locally stored landscape and category photos, the $100 free standard shipping threshold, seasonal banner and support highlights. Follow the hero action to Shop, each of five category links to its filtered catalog, a Featured Gear card to its matching product and Our Mission to About Us. Confirm featured prices and availability match inventory. Check mobile navigation and ensure links work without hover.

On mobile and desktop, open About Us from Our Mission. Locate the founding story, mission, vision, business strategy, illustrated values and sustainability commitment. Verify four fictional leaders each have a name, role, profile and locally stored AI-generated headshot. Follow the catalog action to Shop.

On desktop and mobile, visit Contact Us without signing in. Find the fictional contact details and hours. Expand the FAQs for shipping, returns and sizing. Check inline errors for invalid input. Submit synthetic inquiries with and without an order number. Verify the confirmation says the message was neither sent nor saved. Check that no form data is transmitted or persisted.

### US5 · Recover from errors without losing a cart (P1)
Delay inventory loading and verify skeletons appear. Make inventory unavailable, verify a service error distinct from empty results, restore it and retry without reloading. Visit an unknown route and return to Shop from the branded 404 page. Verify cart notifications and errors are announced to assistive technology.

With the order service unavailable, attempt checkout and verify the cart remains editable. In US3 verify availability refreshes automatically and the error identifies the item and applicable size. Submit the same purchase twice rapidly and verify one confirmation, one persisted order and one inventory deduction. Check payment recovery per US2.

## Cross-tier acceptance checks

- AC-01 (FR-02, FR-07, FR-08). Exercise the two independent JSON REST services directly. Verify list, ID and name lookups agree on product identity, price and quantity. Confirm a successful purchase changes the next lookup. The relational database is the source of inventory and orders. Neither service nor the storefront may substitute hardcoded records when unavailable.
- AC-02 (FR-04, FR-06–08, FR-11). Submit empty carts, nonpositive and fractional quantities, missing products and invalid sizes. Verify actionable errors and unchanged order, customer, line, shipping, payment and stock data. Verify incorrect client prices cannot override catalog prices. If the reviewed price differs from current data, require the US2 reconfirmation before any writes.
- AC-03 (FR-09, FR-12, FR-22). Separately from sequential US3, submit two independent orders concurrently for the last headlamp. Expect one confirmation, one stock conflict, zero headlamps left and only the winner’s records. Repeat with the last medium fleece and verify six large units remain after a fresh reset and purchase. Distinguish these independent orders from US5 retries of one purchase.
- AC-04 (FR-08, FR-12). Compare before and after database records for a successful multi-line order and a rejected multi-line order. Include customer, shipping, mock reference, confirmation, line prices, totals and all affected stock counts. Verify rejection leaves every compared record unchanged.

## Functional requirements

| ID | Observable behavior |
|---|---|
| FR-01 | Consistent header, navigation and footer connect Home, Shop, About Us, Contact Us and Cart. Home features selected products. |
| FR-02 | Inventory REST API returns JSON for list, ID and name queries. Seed exactly four products each in backpacks, camping, footwear, apparel and accessories. Every listing shows name, price and available quantity from the API. |
| FR-03 | Search, filter, sort by price and open details with image and description. Distinguish loading, failed requests, empty results, low stock and sold out. Show exact counts. Label 4+ in stock, 1–3 low stock and 0 sold out. Prevent adding sold-out items. Offer an in-stock-only filter. Place sold-out products last even when sorting by price, preserving price order within each group. Recommend available alternatives on sold-out product details when possible. |
| FR-04 | Persist product IDs, selected sizes where applicable and positive integer quantities across reloads. Support edits and removal. Recheck availability and prices before order submission. |
| FR-05 | Guide shoppers through information, shipping, simulated payment, review and confirmation. Back preserves edits. Fill Demo Data populates synthetic fields. Invalid fields get specific errors. |
| FR-06 | Show subtotal, delivery and final total. Use USD with no simulated sales tax. Standard delivery costs $7 below a merchandise subtotal of $100 and is free at $100 or more. Express always costs $15. |
| FR-07 | Order processing JSON REST API rejects empty orders, invalid quantities, missing products, insufficient stock, payment declines and simulated processing errors with actionable errors and no partial writes. Use current server prices for all calculations. If any price differs from the last reviewed price, show old and new prices, recalculate shipping and total, and require renewed confirmation. Preserve the cart and make no order or inventory changes until confirmed. |
| FR-08 | A successful order returns a unique branded confirmation number and itemized receipt. Persist the confirmation number, order date and time, customer, shipping, mock reference, order lines, purchase prices and totals with stock changes. Clear the cart only on success. |
| FR-09 | Simultaneous attempts to buy the final unit yield one success and one stock conflict. Stock never becomes negative. |
| FR-10 | Support information and simulated contact form are accessible without an account. |
| FR-11 | Keep 20 products. Apparel and footwear require an available size with independent stock. Other products have one stock count. No color variants. Without a size filter, listings use total available units across sizes for FR-03. With a size filter, apply FR-16. Show exact stock and status for the selected size. Keep sizes separate in the cart, order lines and receipt. Validate and decrement only the purchased size. Reject missing, invalid or unavailable size choices without partial writes. |
| FR-12 | Neither adding items to a cart nor starting checkout reserves stock. At final submission, recheck all quantities against current stock for each product and applicable size. Only a successful order reduces stock. On conflict identify the affected item and size, preserve the editable cart and make no partial updates. |
| FR-13 | Show four fictional payment cards. Visa •••• 4242 and Mastercard •••• 5555 approve, Visa •••• 0002 declines and Mastercard •••• 9999 simulates a processing error. Demo autofill selects an approved card. Never collect raw card numbers or CVVs. Allow switching cards and retrying after failure. Generate and persist a unique mock payment reference only for a successful order. |
| FR-14 | Show the Summit Supply confirmation number (e.g., SS-2026-8F4K2M), order date and time, product images, names, sizes where applicable, quantities, unit prices, line totals, subtotal, shipping fee, final total, shipping address, delivery method, estimated delivery date and masked demo payment method. Estimate delivery 5 business days after purchase for standard or 2 for express. Start counting the next day, skipping Saturdays and Sundays only. Weekday holidays count. Offer Print / Save as PDF and Continue Shopping. |
| FR-15 | Clearly label checkout as simulated and instruct shoppers to use synthetic data only. Offer one-click Fill Demo Data. Require name, email, US phone, street, city, state and ZIP for US-only shipping. Apartment or suite is optional. Format US phone numbers and provide a state dropdown. Accept five-digit ZIP and ZIP+4. Validate required fields, email, phone and address formats in the browser and order service. Show specific inline errors and preserve edits between steps. |
| FR-16 | Search names and descriptions live. Support multiple categories, minimum and maximum prices, apparel and footwear sizes, and availability. Match any selected category and apply other filters together. Include price endpoints. When filtering by size, show the selected size’s count and status separately from the all-size total. Use selected-size stock for warnings, sold-out ordering and In Stock Only. Keep zero-stock matches visible as sold out unless In Stock Only is enabled. Offer featured, name and price sorting with FR-03 sold-out ordering. Show a live product count, removable filter tags, Clear All Filters, helpful empty results and a mobile filter drawer. |
| FR-17 | Provide responsive product pages with breadcrumbs, zoomable image, name, price, description, availability and expandable specifications including materials, weight and dimensions where applicable. Offer quantity controls, interactive size selection per FR-11 with unavailable sizes disabled, shipping information and free standard shipping eligibility based on the cart subtotal per FR-06. Show related products from the same category, excluding the current product. Retain FR-03 available alternatives for sold-out products. After a successful Add to Cart, open a confirmation drawer showing the updated subtotal. |
| FR-18 | Provide a slide-out mini cart accessible from navigation and a synchronized full cart page. Show images, names, applicable sizes, prices, editable quantities, a live count of units, subtotal, free standard shipping progress, estimated shipping and total per FR-06. Support removal, undo, inline stock warnings, Continue Shopping, checkout for eligible carts and a dedicated empty state. Persist cart contents across sessions in the same browser profile. |
| FR-19 | Home includes a free standard shipping announcement per FR-06, full-width landscape hero with branded headline and Shop action, Shop by Category photography grid, interactive Featured Gear cards using current inventory, seasonal promotional banner, Our Mission link to About Us, customer service highlights, subtle hover and scroll effects and responsive mobile navigation. Store photography locally. |
| FR-20 | About Us presents a full-width mountain landscape, fictional founding story, mission, vision, business strategy, core values with custom icons, sustainability commitment, four fictional leadership profiles with AI-generated professional headshots and a link to Shop. Clearly identify the company and leadership as fictional. |
| FR-21 | Contact Us includes a branded support banner, fictional email and phone, business hours, and expandable FAQs covering shipping and delivery, returns and exchanges, and product sizing. State the same delivery rules as FR-14. The responsive form offers support category selection, an optional order confirmation number and inline validation. Clearly label the simulation. Confirm valid submissions without transmitting or retaining form data. |
| FR-22 | Show skeletons during inventory loading, progress indicators during submission, a branded 404 page, cart action toasts and accessible, specific error messages. Distinguish service outages from empty results and offer inventory retry. On stock conflict refresh availability automatically and identify the affected item and size where applicable. Preserve the cart after failure and allow payment recovery. Prevent duplicate orders from repeated submissions of the same purchase. |
| FR-23 | Fresh setup and explicit reset restore identical counts for 15 in-stock products (4–50 units), three low-stock products (1–3) and two sold-out products. Classify products by total stock across sizes. Include unavailable and last-unit sizes. |

## Approved seed catalog (FR-02)

Approved FR-23 counts (prompt 46). Footwear follows US sizes 7 / 8 / 9 / 10 / 11. Apparel follows S / M / L / XL. Single means no size selection.

| Category | Product | USD | Units | Units by size |
|---|---|---:|---:|---|
| Backpacks | Ridgeline 28L Daypack | $89.99 | 18 | Single |
| Backpacks | Summit 45L Hiking Pack | $149.99 | 9 | Single |
| Backpacks | Expedition 65L Pack | $229.99 | 2 | Single |
| Backpacks | Trailhead 18L Daypack | $59.99 | 24 | Single |
| Camping | Alpine 2-Person Tent | $299.99 | 4 | Single |
| Camping | Basecamp Sleeping Bag | $129.99 | 12 | Single |
| Camping | Horizon Sleeping Pad | $79.99 | 0 | Single |
| Camping | Timberline Camp Chair | $49.99 | 16 | Single |
| Footwear | Traverse Hiking Boots | $159.99 | 14 | 2 / 4 / 5 / 3 / 0 |
| Footwear | Ridge Trail Runners | $119.99 | 22 | 3 / 6 / 7 / 4 / 2 |
| Footwear | Canyon Hiking Sandals | $69.99 | 10 | 0 / 3 / 4 / 2 / 1 |
| Footwear | Glacier Waterproof Boots | $189.99 | 0 | 0 / 0 / 0 / 0 / 0 |
| Apparel | Alpine Fleece Jacket | $89.99 | 11 | 4 / 1 / 6 / 0 |
| Apparel | Summit Rain Shell | $149.99 | 3 | 0 / 1 / 2 / 0 |
| Apparel | Trail Performance Shirt | $34.99 | 28 | 6 / 10 / 8 / 4 |
| Apparel | Ridgeline Hiking Pants | $74.99 | 12 | 2 / 5 / 4 / 1 |
| Accessories | Stainless Steel Water Bottle | $24.99 | 35 | Single |
| Accessories | Rechargeable Headlamp | $39.99 | 1 | Single |
| Accessories | Trekking Poles | $64.99 | 14 | Single |
| Accessories | Merino Wool Socks | $15.00 | 50 | Single |

## Entities and boundaries

Product holds the current price. Stock is tracked per size for apparel and footwear and per product otherwise. Cart represents purchase intent. Each confirmed order owns one or more lines, shipping details and a mock payment reference. Lines preserve purchase-time prices. No accounts, live payments, real email delivery or cloud deployment.

## Success criteria and verification plan

- SC-01: All five journeys pass at 390px and 1440px widths without horizontal page overflow. Use local imagery and the approved Premium Outdoor palette.
- SC-02: Fresh setup yields 20 items. Restart preserves changes. Explicit reset restores every product and size count and the FR-23 distribution. Automated tests use isolated databases.
- SC-03: Compare exact database changes for success, stale stock, invalid input, simulated decline, processing error and concurrent purchase. Verify the $99.99 and $100.00 delivery boundary.
- SC-04: Run automated unit tests for inventory validation, totals and order handling. Run backend, component and browser tests locally and on GitHub pushes with lint, build, coverage and artifacts. Record results and review findings against requirement IDs.
- SC-05: A professor can use the README, dependency and configuration examples, schema and seed scripts from a clean checkout to set up, start, test, reset and stop locally, exercise both REST services and inspect before/after data without cloud credentials.

## Clarifications

### Session 2026-12-12

- Q: How are delivery and tax calculated? → A: Option A (FR-06, prompt 24). USD, $7 standard below $100, free standard at $100 or more, $15 express, no tax.

- Q: How should inventory availability be displayed? → A: Option C (FR-03, prompt 25). Show exact quantities, warn at 1–3 units, support in-stock filtering, list sold-out items last and recommend available alternatives.

- Q: Which products have variants? → A: Option B (FR-11, prompt 27 supersedes 26). Size variants for apparel and footwear only.

- Q: When is inventory reserved? → A: Option A (FR-12, prompt 28). No reservations. The first successful order wins the last unit.

- Q: How are payments simulated? → A: Option B (FR-13, prompt 29). Four selectable demo cards with deterministic outcomes, handled within the existing two services.

- Q: What should follow a successful purchase? → A: Option B with a branded confirmation number (FR-08, FR-14, prompt 30). Provide a printable detailed digital receipt.

- Q: How should checkout validate shopper information? → A: Option B (FR-05, FR-15, prompt 31). Enhanced US-only validation and synthetic autofill without external address verification.

- Q: How should shoppers discover products? → A: Option B (FR-03, FR-16, prompt 32). Enhanced search, combined filters and sorting with mobile controls.

- Q: What should product details include? → A: Option B (FR-17, prompt 33). Premium product pages with shipping eligibility, related products and cart confirmation.

- Q: How should shoppers manage the cart? → A: Option B (FR-04, FR-18, prompt 34). Synchronized mini and full carts with persistent contents and free shipping progress.

- Q: What should Home include? → A: Option B (FR-01, FR-19, prompt 35). Premium outdoor storefront with local photography and direct paths to categories and products.

- Q: What should About Us include? → A: Option B (FR-20, prompt 36). Premium brand storytelling with four fictional leaders. Draft copy proposes a 2018 founding in Boulder, Colorado, “Built for the Journey.” and direct-to-consumer premium gear for outdoor enthusiasts. Proposed values are quality, sustainability, accessibility and adventure.

- Q: What customer support is available? → A: Option B (FR-10, FR-21, prompt 37). Enhanced self-service support and a simulated contact form with no delivery or storage.

- Q: How should the storefront recover from errors? → A: Option B (FR-22, prompt 38). Accessible feedback, inventory retry and refresh, preserved carts and duplicate submission prevention.

- Q: Where should Summit Supply sit on price and positioning? → Original Option B, premium but accessible (prompt 40 supersedes prompt 39). See approved seed catalog.

- Q: How should starting inventory be distributed? → A: Option B (FR-23, prompt 41). Fixed, varied quantities on every reset. Exact counts and size ranges approved in prompt 46.

- Q: How are delivery dates estimated? → A: Option B (FR-14, FR-21, prompt 43). Count five weekdays for standard and two for express after the purchase date.

- Q: What if prices change after review? → A: Option B (FR-07, prompt 44). Show revised prices, shipping and total and require reconfirmation before committing the purchase.

- Q: How does size filtering affect inventory? → A: Option B (FR-11, FR-16, prompt 45). Show size-specific availability and the separate product total.

Use isolated test data for $100.00, which the approved seed prices cannot produce. One Canyon Hiking Sandals pair and two Merino Wool Socks units total $99.99. SC-03 expected totals (standard / express) are $106.99 / $114.99 for $99.99 of merchandise and $100 / $115 for $100.

Application verification is pending. No application code has been implemented.
