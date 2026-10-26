# Stylebook

A personal collection of websites worth coming back to. The app provides a 25/75 library and preview layout, 49 curated references in six folders, search, dark and light themes, and loading and retry states.

## Run locally

Requires Node.js 20 or newer. No dependencies to install.

```sh
npm run dev
```

Open http://127.0.0.1:4173. Run `npm run check` to check JavaScript syntax and `npm test` to validate the catalog, deduplication, safe URLs, and asset paths. The deployable website is the `dist/` directory; no build step is required.

## Update the collection

Edit `dist/sites.js` to add or update references. Every entry has an ID, title, URL, and fallback monogram. An optional `favicon` points to the website's own icon in `dist/assets/favicons/`; when absent or unable to load, a circular black-and-white monogram appears. An optional `snapshot` points to a locally stored screenshot when the source site blocks embedding. Preserve functional query strings; remove authentication tokens and tracking parameters.

Light is the default theme. The optional dark theme uses pure black (`#000000`) surfaces. Previews fill the entire right column without padding, rounded corners, or browser-style framing; compact floating controls provide reload and opening the original website.

## Preview behavior

- Selecting a website loads its preview and displays a spinner and loading message until the load event.
- A 20-second timeout offers retry, showing a partially loaded live preview, and opening the original website. A late load can still finish successfully; switching references clears old listeners and timers.
- Cantor8 and Baseten send `X-Frame-Options: SAMEORIGIN` and `Content-Security-Policy: frame-ancestors 'self'` (checked October 26, 2026). Their previews use explicitly labeled saved screenshots. Open the original for scrolling interactions and animation.
- Browsers do not reliably report cross-origin iframe failures to parent pages. A load event is not proof that embedded content rendered. Every preview includes a floating “Open website” fallback. Embedding policies can change; update the snapshot setting if needed.
- The theme and last selected reference are saved in the current browser. Light is the default; subsequent theme choices are saved. The app still works when browser storage is unavailable.
- Desktop uses 25/75 columns and 14px regular text. The sidebar contains search, a theme toggle, and expandable category folders. The full reference row is a keyboard-accessible preview button; the toolbar opens the original source. Website favicons retain their original shapes on transparent containers; missing icons use circular black-and-white initials. List rows have distinct hover and keyboard focus states, including when selected. Narrow screens stack the library above the preview.

## Categories and bookmark import

The 44 bookmarks from Brave’s primary `Design` folder were imported into their original folders: Fonts, Icons, Collections, and Tools. Inspo and loose Design bookmarks are merged into Websites. Duplicate URLs share one record while retaining membership in the remaining folders. Tools also includes the three explicitly requested tool URLs. Prompts contains the AI design tells prompt, displayed as local plain text without executing its instructions. Authentication and tracking parameters are removed from imported URLs. Unrelated browser bookmarks are excluded. There are 49 unique references; folder counts can overlap.

Folders use the transitions.dev accordion with 250ms expansion, collapse, and chevron transitions; reduced-motion preferences disable those transitions. Closed folder contents are removed from keyboard focus and the accessibility tree. Folders start collapsed and remember which ones you open. An earlier saved Inspo folder state maps to Websites. Search includes category names and expands matching folders. Light mode uses a new explicit preference key so the previous dark default is migrated once.

## Initial website references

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

## Vercel

The tracked `vercel.json` deploys the static `dist/` directory with no framework build or dependency installation. Run `vercel --prod` from the project root after linking it to your Vercel account. The `.vercel/` folder remains local and ignored.
