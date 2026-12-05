# Potdar Store — storefront preview

A responsive, dependency-free storefront frontend for the Potdar Store repository. The root `index.html` is the canonical customer-facing UI preview and can be served as a static site (for example with GitHub Pages).

## Run locally

Open `index.html` in a browser, or serve this directory with any static file server. No build step, package installation, backend, database, API keys, or credentials are required.

## Included frontend interactions

- Responsive desktop/mobile navigation and mobile quick-navigation bar
- Sample catalog with category selection, text search, sorting, price filtering, and sample-offer filtering
- Product detail dialogs, saved items, quantity controls, and a cart drawer
- Cart, saved items, and area label persisted in browser local storage only
- Clearly simulated checkout flow (does not create an order or accept payment)
- Client-only newsletter confirmation (does not send or store an email)
- Keyboard-accessible controls, visible focus, skip link, reduced-motion support, and semantic page regions

## Important: preview, not a live shop

The product catalog and prices in `app.js` are explicitly illustrative UI fixtures. There is no live inventory, verified pricing, product image feed, account, server-side cart, order, tax calculation, delivery-coverage check, payment, newsletter service, or customer data storage. The checkout dialog is intentionally a demo and must not be presented as accepting orders.

Before taking the store live:

1. Replace or remove every sample catalog item and price with verified business data.
2. Replace the placeholder contact email (`hello@potdarstore.example`) and publish reviewed store contact and legal/policy information.
3. Connect trusted backend APIs for catalog, inventory, customer accounts, cart, checkout and orders.
4. Integrate and verify a payment provider server-side; never store payment credentials or secrets in this repository or browser code.
5. Implement real delivery coverage, fees, taxes, fulfilment and refund workflows.
6. Review accessibility, privacy, security headers, analytics/consent, performance, and production deployment.

The existing prototype/design directories are left intact; this implementation makes a clear, runnable root entry point without deleting unreviewed repository content. No confidential data or credentials are included.
