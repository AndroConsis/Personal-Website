# Resume room

Source of the 3D résumé at [prateekrathore.com/room](https://www.prateekrathore.com/room/). Visitors walk around a study, collect fifteen cards and run the machine at sunrise.

The website serves the built page, `public/room/index.html`. After changing anything here, rebuild it from the repository's root and commit the result:

```bash
node room/build.js public/room/index.html
```

- `src/content.js` has the words and facts, and the Formspree address that visitors' notes are sent to.
- `src/page.html` has the styles, the start screen and the plain résumé.
- `src/room.js` places things, `src/models-*.js` build each object, and `src/main.js` has the controls and the finale.
- three.js 0.183.1 loads from jsDelivr when the page opens.

## Tests

The tests open `room/dist/index.html` in Chromium and never send anything to Formspree. They need Playwright, and three.js in `room/lib`:

```bash
npm install --prefix room/lib three@0.183.1
node room/build.js
node room/test/input.js
node room/test/finale.js          # add "phone" for a phone-sized screen
node room/test/notes.js post      # or postfail, none, owner, visitor, refused
```
