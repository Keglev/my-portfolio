# Deployment

[← Architecture index](index.md)

This project deploys the React app to Vercel (live site). The Projects section is static, hand-curated content in `src/data/projects.config.js` — there is no data-fetch step before the build. The documentation site and the test coverage report are published separately to GitHub Pages via the `gh-pages` branch.

## Contents

- [Deployment targets](#deployment-targets)
- [Environment variables](#environment-variables)
- [Deploying to Vercel](#deploying-to-vercel)
- [Running locally](#running-locally)
- [Build artifacts](#build-artifacts)
- [Security](#security)
- [Troubleshooting](#troubleshooting)
- [References](#references)

## Deployment targets

| Target | URL | Trigger | Branch |
|--------|-----|---------|--------|
| Vercel (live site) | https://carloskeglevich.de | `frontend-deploy.yml`, after CI passes on `main` | main |
| Vercel (preview) | generated per pull request | Vercel's Git integration | pull request branch |
| GitHub Pages (docs site, coverage, SBOM) | https://keglev.github.io/my-portfolio/ | `docs-deploy.yml`, after CI passes on `main` or on a docs push | gh-pages |

`carloskeglevich.de` (the apex) is the site. The `www` host redirects (308) to it, and Vercel's generated `*.vercel.app` deployment URL still resolves — both are hosting details, not addresses to publish. The smoke test in `frontend-deploy.yml` follows redirects and checks the custom domain, so a healthy build behind broken DNS fails the deploy instead of passing it.

## Environment variables

The build consumes exactly one application secret: `VITE_WEB3FORMS_KEY`, the Web3Forms access key for the contact form. It is read at build time as `import.meta.env.VITE_WEB3FORMS_KEY` and baked into the bundle, so it must be present when the production build runs. Vercel stores the key as a Sensitive variable and never hands its value to the CLI, so `frontend-deploy.yml` takes it from the GitHub secret of the same name, fails fast if that secret is empty, and checks after the build that the key is in the bundle — rather than shipping a form that silently delivers nothing. Preview deployments read the copy stored in Vercel. The `VITE_` prefix is required: Vite exposes only prefixed variables to client code.

"Public access key" is accurate rather than careless. Web3Forms keys are designed to be visible in client-side bundles; this one lives in Actions secrets to keep it out of git history, not because exposure would be a breach.

Separately, the `VERCEL_TOKEN`/`VERCEL_ORG_ID`/`VERCEL_PROJECT_ID` triple is deploy-time only — used by the pinned Vercel CLI to pull the project settings and upload the prebuilt output, never read by the application code. See [Context](03-context.md) for the full input table, including the GitHub personal access token that this pipeline no longer uses at all.

## Deploying to Vercel

Production deployment runs through GitHub Actions using a prebuilt artifact. Vercel's servers do not build production — the pinned Vercel CLI builds the tested commit on the runner and uploads a ready-to-serve `.vercel/output/` directory.

`vercel.json` in the project root holds five settings. `git.deploymentEnabled.main: false` stops Vercel's Git integration from deploying `main`, so Vercel builds preview deployments only and production always comes from the tested commit via `frontend-deploy.yml` ([ADR-011](09-decisions/ADR-011-claimant-gate-and-tested-commit-deploys.md)). `buildCommand` and `outputDirectory` tell those preview builds how to build the app. `redirects` keeps the old CV file names working. `headers` sets the security response headers for every path; see [Security](#security).

1. Connect the GitHub repository to a Vercel project and record `VERCEL_TOKEN` (team-scoped), `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` and `VITE_WEB3FORMS_KEY` as GitHub Actions secrets (first-time setup only).
2. Merge a pull request — `frontend-ci.yml` runs on `main`; when it succeeds, `frontend-deploy.yml` starts for the commit it tested.
3. The gate skips the deploy when the merge changed only tests, CI files or docs; production keeps the previous build.
4. Otherwise `vercel pull` and `vercel build --prod` build the commit, and `vercel deploy --prebuilt --prod` uploads `.vercel/output/`.
5. The custom domain and its security headers are checked on the live site.

```mermaid
flowchart LR
    A[Merge to main] --> B[frontend-ci.yml passes]
    B --> C[frontend-deploy.yml\npublish gate]
    C --> D[vercel build --prod\n.vercel/output/]
    D --> E[vercel deploy --prebuilt --prod\nVercel CDN]
    E --> F[smoke test + header check\ncarloskeglevich.de]
```

Step-by-step details of every workflow are in [CI/CD Pipeline](07-deployment.md).

## Running locally

Build and serve the production bundle on `http://localhost:4173`:

```powershell
npm run build
npm run preview
```

A manual production deploy is not done from a workstation: run `frontend-deploy.yml` by hand (`workflow_dispatch`) instead, so the same pinned CLI, secrets and checks apply.

## Build artifacts

`dist/` (the Vite production bundle, with the pre-rendered page in `dist/index.html`) and `dist-ssr/` (the build-time renderer, never deployed) are generated by `npm run build` and are intentionally excluded from version control. CI regenerates them on every build.

## Security

- Do not commit tokens to source control — store them in GitHub Actions secrets.
- `vercel.json` sends these response headers on every path; Vercel adds `Strict-Transport-Security` itself:

| Header | Value and reason |
|---|---|
| `Content-Security-Policy` | Same-origin by default. Exceptions: `api.web3forms.com` (contact form submit), `data:` images (the project-card placeholder) and fonts (small font files Vite inlines), and `vercel.live`, `vercel.com`, `assets.vercel.com` and the Pusher websocket for the Vercel toolbar on preview deployments. The toolbar also requires `'unsafe-inline'` in `style-src`; scripts stay without it. `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`. |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY`, for browsers that ignore `frame-ancestors` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | Camera, microphone, geolocation, payment and USB disabled |
| `Cross-Origin-Opener-Policy` | `same-origin` |

- `frontend-deploy.yml` checks after every production deploy that the live site still sends the first five of these headers, and fails the run if one is missing.
- Changing what the site loads (a new third-party script, font or API) requires a matching CSP change, otherwise the browser blocks it.

## Troubleshooting

- **The deploy stops at the key check** — the GitHub secret `VITE_WEB3FORMS_KEY` is empty or not available to the workflow.
- **The token check fails on a pull request** — the Vercel token was revoked or is not team-scoped; the pinned CLI cannot read project settings with a personal legacy token.
- **The smoke test fails but Vercel shows the deployment** — check the domain assignment in the Vercel project; the generated URL can be healthy while the custom domain is not.

## References

- [Vercel documentation](https://vercel.com/docs)
- [GitHub Pages documentation](https://docs.github.com/en/pages)
- [Vite — environment variables and modes](https://vite.dev/guide/env-and-mode)
