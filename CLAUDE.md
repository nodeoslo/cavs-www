# CAVS website

Website for the MIT Center for Advanced Visual Studies Special Collection.
Node/Express server with server-side rendered React, content from Sanity
(project `e5dtp8wy`, dataset `production`).

## Language

- Code comments must always be in English.
- Commit messages, pull request descriptions, documentation and other text
  in the repository must also be in English.

## Running locally

```bash
npm install
NODE_ENV=production npm run build
node build/server.js
```

For development, `npm start` builds, starts the
server and rebuilds on changes. The app runs on port 3000 and Browsersync
(live reload) on port 3001. It cleans the `build` folder first, so run the
production build again before `node build/server.js`.

- The app is served under the `/cavs` base path: http://localhost:3000/cavs/
- Use port 3000 or 3001. The Sanity project only allows these localhost
  origins (CORS), so client-side requests fail on other ports.

## Missing images

Image files uploaded to Sanity before July 2017 no longer exist on
`cdn.sanity.io`, although their asset documents still do.

- A missing image is treated exactly like an image that was never there.
  `src/createFetch.js` removes such image entries from every query result, so
  components never see them and `images[0]` can always be shown.
- Lists that show a cross for documents without images (works, search) show
  the same cross when all images are missing. Nothing else shows a cross, and
  the home page must never show missing images.
- `npm run missing-images` checks every asset against the CDN and writes
  `MISSING_IMAGES.md` and `missing-images.json` (both ignored by git) with the
  affected documents.
