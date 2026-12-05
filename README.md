# Potdar Store — storefront preview

A responsive, dependency-free storefront frontend for the Potdar Store repository. The root `index.html` is the canonical customer-facing UI preview and can be served as a static site.

## Run locally

Open `index.html` in a browser, or serve this directory with any static file server. No build step or package installation is required.

## Existing storefront interactions

The existing `app.js` provides responsive navigation, sample catalog search and filters, product details, saved items, quantity controls, a cart drawer, browser-local storage, and a clearly simulated checkout. These are frontend preview behaviors; they do not create real orders or accept payment.

## Optional UX enhancements

`storefront-enhancements.js` adds subtle button and catalog motion, accessibility focus states, information/pricing cards that preserve the existing palette, and a six-digit Indian PIN lookup. To enable these enhancements, include it after `app.js` in `index.html`:

```html
<script src="app.js" defer></script>
<script src="storefront-enhancements.js" defer></script>
```

The PIN lookup uses the public Indian postal PIN directory to identify a PIN's district/state. Maharashtra and Madhya Pradesh are the planned regions. A match is **not** a promise of serviceability: exact address coverage, stock, delivery times, fees, and ability to place an order must be verified by a connected store backend. The PIN is sent to the public postal lookup provider for the lookup; do not enter sensitive personal information in this demo.

`window.PotdarLoading.show()` and `.hide()` are available for future asynchronous catalog loading. The current sample catalog is local and renders immediately, so no artificial skeleton delay is added.

## Before launch

- Replace illustrative products and prices with verified business data.
- Connect trusted backend APIs for catalog, inventory, customer accounts, cart, checkout and orders.
- Integrate and verify a payment provider server-side; never store payment credentials or secrets in browser code.
- Implement real service coverage, delivery fees, taxes, fulfilment and refund workflows.
- Replace the placeholder contact email and review privacy, accessibility, security, and legal information.
