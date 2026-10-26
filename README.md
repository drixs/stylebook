# Stylebook

A personal collection of websites worth coming back to. The app provides a 25/75 library and preview layout, eight curated references, search, dark and light themes, and loading and retry states.

## Run locally

Requires Node.js 20 or newer. No dependencies to install.

```sh
npm run dev
```

Open http://127.0.0.1:4173. Run `npm run check` to check JavaScript syntax. The deployable website is the `dist/` directory; no build step is required.

## Update the collection

Edit `dist/sites.js` to add or update references. Every entry has an ID, title, URL, and fallback monogram. An optional `favicon` points to the website's own icon in `dist/assets/favicons/`; when absent or unable to load, a circular black-and-white monogram appears. An optional `snapshot` points to a locally stored screenshot when the source site blocks embedding. Preserve original URLs, including their query strings.

The dark theme uses pure black (`#000000`) surfaces. Light mode remains available. Previews fill the entire right column without padding, rounded corners, or browser-style framing; compact floating controls provide reload and opening the original website.

## Preview behavior

- Selecting a website loads its preview and displays a spinner and loading message until the load event.
- A 20-second timeout offers retry, showing a partially loaded live preview, and opening the original website. A late load can still finish successfully; switching references clears old listeners and timers.
- Cantor8 and Baseten send `X-Frame-Options: SAMEORIGIN` and `Content-Security-Policy: frame-ancestors 'self'` (checked October 26, 2026). Their previews use explicitly labeled saved screenshots. Open the original for scrolling interactions and animation.
- Browsers do not reliably report cross-origin iframe failures to parent pages. A load event is not proof that embedded content rendered. Every preview includes a floating “Open website” fallback. Embedding policies can change; update the snapshot setting if needed.
- The theme and last selected reference are saved in the current browser. Dark is the default. The app still works when browser storage is unavailable.
- Desktop uses 25/75 columns and 14px regular text. The sidebar contains search, a theme toggle, and the reference list. Website favicons retain their original shapes on transparent containers; missing icons use circular black-and-white initials. List rows have distinct hover and keyboard focus states, including when selected. Narrow screens stack the library above the preview.

## Initial references

1. [Integrated Biosciences](https://integratedbio.com/)
2. [Breakthrough Energy](https://www.breakthroughenergy.org/)
3. [Cantor8](https://www.cantor8.io/)
4. [Consumer App Studio](https://www.consumerapp.studio/?ref=unsection.com)
5. [Ruul](https://ruul.io/)
6. [Baseten](https://www.baseten.co/)
7. [Shopify Design](https://shopify.design/)
8. [Premotio](https://premotio.com/)

## Privacy and scope

This version is a static reference viewer. The private hosted deployment restricts access through its hosting provider; the app itself does not implement accounts or a database. Publishing these static files elsewhere does not add authentication. External live previews contact their original websites directly. Screenshot assets are reference captures, not editable design assets; their designs belong to their original owners.
