# CraveTrade Deployment

## Local preview

```powershell
npm install
npm run build
npm start
```

The local static server serves `out/`, typically at `http://localhost:3000`.

## Static export

Next.js is configured with `output: "export"`. Production output is written to
`out/`. The build contains no server runtime, API route, database, or authentication
dependency.

## AWS Amplify

Use `amplify.yml` with the static artifact directory `out/`. Configure a
preview branch for client review and disallow search-engine indexing for private
previews. Access control must not rely only on `robots.txt`.

## Custom domain and HTTPS

Set `NEXT_PUBLIC_SITE_URL` before production builds when a canonical production
URL is available. Configure DNS and managed HTTPS through the selected Amplify
app, then verify lesson refreshes, assets, sitemap, robots.txt, and 404 behavior.
Do not add a production domain until the client approves it.

## Rollback

Redeploy the previous known-good Amplify deployment or artifact. Preserve the
build artifact and source tag for each release.

## Public deployment

Public deployment and domain publication require explicit client authorization.

