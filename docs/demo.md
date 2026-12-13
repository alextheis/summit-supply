# Summit Supply recording guide

Aim for six minutes. Use synthetic data and two independent browser profiles. Two tabs in one profile share cart storage. Use a fresh demonstration database. Reset only if existing orders can be discarded. See the [setup guide](../README.md).

1. **0:00 to 0:45** Introduce the store and show the React client, inventory service, order service and shared SQLite database. Keep a second terminal open at the project root.
2. **0:45 to 1:45** Show the storefront, search, filters and a product detail. Run `python3 manage.py inspect`. On fresh seed, point out 18 Ridgeline 28L Daypacks, one Rechargeable Headlamp and no orders.
3. **1:45 to 3:00** Add one daypack and one headlamp in each profile. Choose Checkout, Fill Demo Data, standard shipping and Visa ending 4242. Reach review in both profiles before either submits. Show the $129.98 total and free shipping. Inspect again to check that review reserves nothing.
4. **3:00 to 4:00** Place the first order. Show the branded receipt and confirmation before refreshing. Inspect the database. Expect one order, two lines, 17 daypacks and zero headlamps.
5. **4:00 to 5:15** Submit the second review. Show the inventory warning and retained cart. Inspect again to verify that there is no second order or extra daypack decrement. If the page already refreshed and blocked submission, describe that accurately and show the separate API conflict test.
6. **5:15 to 6:00** Stop with Ctrl+C, restart with `python3 manage.py start` and inspect again. Compare confirmation numbers. Explain one decision you made and one check you personally performed.

Use your actual recording results. Keep terminal paths, personal details and credentials out of the capture where possible.
