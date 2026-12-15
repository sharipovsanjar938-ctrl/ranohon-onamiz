# Onajonim ❤️

A cinematic, responsive tribute made for your mother. The project is plain HTML, CSS, and vanilla JavaScript: no build step or runtime dependencies.

## Files

- `index.html` — Uzbek content, letter, memories, and blessings
- `style.css` — responsive visual design, transitions, and reduced-motion styles
- `script.js` — reveal effects, generated piano music, and graceful image fallbacks
- `assets/favicon.svg` — matching site icon

## Preview

Open `index.html` in a modern browser. The page attempts to start its generated piano melody on load; if the browser blocks autoplay, it retries after the first page interaction. Use the floating music button to pause or resume, and your choice is remembered for the current tab session. Gallery images and web fonts need an internet connection; the page has image and font fallbacks if they are unavailable.

To personalize the memories, replace the three gallery image URLs in `index.html` with your own photos.

## Deploy with GitHub Pages

1. Add the project files to the root of a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)`, then save.
