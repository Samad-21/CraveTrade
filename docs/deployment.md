# Azure Static Web Apps deployment

Build with `npm run build` and publish `out/` with the Azure Static Web Apps GitHub Action. The repository contains `staticwebapp.config.json` for route fallback, MIME types, and security headers.

Use the default generated GitHub Action workflow or Azure Pipelines. Configure the SWA deployment token as a repository secret. Do not enable managed APIs or authentication for this plan. Add a custom domain only after route, asset, 404, and cache checks pass.
