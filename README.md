

## Optional interaction polish

The existing storefront already includes its own catalog, search/filter, cart, saved-items, product-detail, and preview-checkout interactions. For consistent pressed/focus micro-interactions and staggered catalog entrances, an optional progressive enhancement is available in `storefront-enhancements.js`. Load it after `app.js` in `index.html`:

```html
<script src="app.js" defer></script>
<script src="storefront-enhancements.js" defer></script>
```

The enhancement preserves the existing palette and layout and exposes `window.PotdarLoading.show()` / `window.PotdarLoading.hide()` for future asynchronous catalog loading. The current catalog is local sample data, so skeletons should only be shown when real asynchronous API requests are connected. This does not add real accounts, inventory, delivery verification, orders, or payments; those require trusted backend services.
