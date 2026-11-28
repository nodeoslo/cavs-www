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

- The app is served under the `/cavs` base path: http://localhost:3000/cavs/
- Use port 3000 or 3001. The Sanity project only allows these localhost
  origins (CORS), so client-side requests fail on other ports.
