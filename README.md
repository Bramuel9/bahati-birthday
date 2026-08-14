# Bahati Birthday

A static birthday surprise website: open `index.html` in a browser.

## Tests

The page logic in `js/script.js` is covered by unit tests that load
`index.html` into jsdom and run the real script against it.

```bash
npm install
npm test          # run the suite once
npm run test:watch
npm run coverage  # text + html report in coverage/
```

`tests/helpers/loadPage.js` builds a fresh page for every test and stubs the
browser APIs the script depends on (clock, `Math.random`, `matchMedia`,
`IntersectionObserver`, audio playback), so tests are deterministic.
