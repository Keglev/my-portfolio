# CI/CD Pipeline

[← Architecture index](index.md)

Six GitHub Actions workflows build, check and publish the portfolio. Two of them are CI claimants: each owns one required check and decides from the pull request's diff whether its work is needed. Two publish from `main`, and they start only after CI has passed on that commit: they build and ship the commit that CI tested, never "whatever `main` is now". The remaining two are reusable building blocks. The reasoning is recorded in [ADR-011](09-decisions/ADR-011-claimant-gate-and-tested-commit-deploys.md); this chapter describes how the pipeline works today.

The Projects section renders from the hand-curated `src/data/projects.config.js`, so no workflow fetches project data. The pipeline only checks, builds and publishes.

## Table of Contents

- [Pipeline Diagram](#pipeline-diagram)
- [Workflow Files](#workflow-files)
- [Pull Requests: Claimants and Required Checks](#pull-requests-claimants-and-required-checks)
- [Main: Tested-Commit Deploys and Publish Gates](#main-tested-commit-deploys-and-publish-gates)
- [Concurrency](#concurrency)
- [Supply Chain](#supply-chain)
- [Repository Layout: why the root files are at the root](#repository-layout-why-the-root-files-are-at-the-root)
- [References](#references)

## Pipeline Diagram

```mermaid
flowchart TD
    PR["Pull request to main"]
    Merge["Squash merge to main"]
    DocsPush["Push to main touching docs/"]

    subgraph CI["frontend-ci.yml"]
        Gate1["claimant gate: frontend"]
        Frontend["lint, audit, tests + coverage,\nbuild, SBOM"]
        Token["Vercel token check"]
        Check1["build-and-test-frontend"]
        Gate1 --> Frontend --> Check1
        Gate1 --> Token --> Check1
    end

    subgraph DPR["docs-pr-check.yml"]
        Gate2["claimant gate: docs"]
        DocsBuild["lint docs scripts,\nbuild architecture site"]
        Check2["build-and-test-docs"]
        Gate2 --> DocsBuild --> Check2
    end

    subgraph FD["frontend-deploy.yml"]
        SiteGate["publish gate: site"]
        Deploy["vercel build + deploy --prebuilt,\nsmoke test, header check"]
        SiteGate --> Deploy
    end

    subgraph DD["docs-deploy.yml"]
        DocsGate["publish gates:\nreports + architecture"]
        Publish["one gh-pages commit,\nwait for the Pages build"]
        DocsGate --> Publish
    end

    PR --> Gate1
    PR --> Gate2
    Merge --> Gate1
    Check1 -->|"workflow_run, success"| SiteGate
    Check1 -->|"workflow_run, success"| DocsGate
    DocsPush --> DocsGate

    class PR,Merge,DocsPush l1
    class Gate1,Frontend,Token,Check1,Gate2,DocsBuild,Check2 l2
    class SiteGate,Deploy l3
    class DocsGate,Publish l4
```

## Workflow Files

| File | Trigger | Responsibility |
|------|---------|----------------|
| `.github/workflows/frontend-ci.yml` | Every pull request to `main`; pushes to `main` outside `docs/`; manual | Lint the whole tree, dependency audit, tests with coverage, production build, CycloneDX SBOM, Vercel token check. Reports the required check `build-and-test-frontend`. On `main` it uploads the `coverage-report` and `sbom` artifacts |
| `.github/workflows/docs-pr-check.yml` | Every pull request to `main`; manual | Lint the docs theme script and the docs build scripts, build the architecture site. Reports the required check `build-and-test-docs`. Publishes nothing |
| `.github/workflows/frontend-deploy.yml` | `workflow_run` after a successful `frontend-ci.yml` push run on `main`; manual | Build the tested commit with the pinned Vercel CLI and deploy it to production; smoke-test the custom domain and the security headers |
| `.github/workflows/docs-deploy.yml` | `workflow_run` as above; pushes to `main` that touch `docs/` or `scripts/docs/`; manual | Publish the coverage report, the SBOM and the architecture site to `gh-pages` in one commit |
| `.github/workflows/claimant-gate.yml` | Called by both CI claimants as their first job | Decide whether the pull request touches the caller's family (`.github/scripts/claimant-gate.sh`) |
| `.github/workflows/yaml-lint.yml` | Called by both CI claimants; manual | Check every YAML file when a pull request changes one (`.github/scripts/check-yaml.sh`, pinned `js-yaml`) |
| `.github/actions/node-setup/` | Composite action used by the jobs that need dependencies | Node 24 with the npm cache, then `npm ci` |

Every rule that decides whether a job runs lives in a shell script under `.github/scripts/`, not in the workflow YAML, so there is one place to read and change it.

## Pull Requests: Claimants and Required Checks

A required check must report on every pull request. A workflow left out by a path filter never reports, and the merge stays blocked; a job skipped by `if:` reports success. So both claimants run on every pull request, and their first job, the claimant gate, does the path filtering:

- **docs** owns `docs/`, `scripts/docs/` and the `docs-*` workflows.
- **frontend** owns everything outside `docs/`. `scripts/docs/` belongs to both on purpose: the docs build runs it, and its unit tests run in the frontend suite.

When the gate answers "not mine", the claimant's work jobs are skipped and its aggregator job (`build-and-test-frontend` or `build-and-test-docs`) passes. When it answers "mine", the aggregator requires the work job to succeed, and the token check and the YAML lint to succeed or skip. A documentation-only pull request therefore never waits on the test suite, and a source change never waits on the docs build.

The frontend job runs, in this order: `npm run lint` over the whole repository, `npm run audit:ci` (fails on a high or critical advisory outside the allowlist in `scripts/audit-check.js`), `npm run test:coverage` (all settings in `vite.config.mjs`, so CI and a local run cannot drift), the coverage group check (`scripts/ci/checkCoveragePartition.js`, see [Testing](08c-concepts-testing.md#enforced-thresholds)), `npm run build`, and `npm sbom` for the runtime dependencies, checked with `jq` to be a non-empty CycloneDX document.

The Vercel token check calls the Vercel API and runs `vercel pull` with the pinned CLI against the preview settings. A deploy credential that stopped working fails a pull request instead of a production deploy. Fork and Dependabot pull requests get no secrets, so the check is skipped for them.

## Main: Tested-Commit Deploys and Publish Gates

After a squash merge, `frontend-ci.yml` runs again on `main` (unless the merge touched only `docs/`). When it succeeds, GitHub starts `frontend-deploy.yml` and `docs-deploy.yml` through `workflow_run`. Both check out `workflow_run.head_sha`, the commit CI tested, and both accept only a successful `push` run from this repository.

Each starts with a gate job that reads the merge's changed paths (`git diff HEAD^ HEAD`; every merge is one squash commit):

| Gate | Script | Publishes when |
|------|--------|----------------|
| site | `publish-gate.sh site` | any changed path can reach the bundle. Skips CI files, docs, lint and editor config, tests and their setup, and the `scripts/` tools |
| reports | `publish-gate.sh reports` | any changed path can change the coverage report or the runtime dependencies. Skips CI files, docs, lint and editor config, static assets and site-only config |
| architecture | `architecture-gate.sh` | the merge touches `docs/` or `scripts/docs/`, published by exactly one of the two `docs-deploy.yml` runs (below) |

The skip lists are allow-lists of what may be skipped: a path not on a list publishes, so a new kind of file defaults to a publish, never to a silent skip. A manual run always publishes.

### frontend-deploy.yml

1. Pull the production settings with the pinned Vercel CLI (`vercel pull --environment=production`).
2. Take the Web3Forms key from the GitHub secret `VITE_WEB3FORMS_KEY`. Vercel stores the key as Sensitive and never hands its value to the CLI, so the `[SENSITIVE]` placeholder is removed; an empty secret stops the run.
3. `vercel build --prod`, which runs `npm run build` (client build and pre-render) and writes `.vercel/output/` with the redirects and headers from `vercel.json`.
4. Verify that the key is in the built bundle (prints a file count, never the value).
5. `vercel deploy --prebuilt --prod`.
6. Smoke-test `https://carloskeglevich.de` (three attempts, HTTP 200 required). The custom domain is tested, not the `*.vercel.app` URL: a healthy build behind a broken domain assignment must fail the deploy.
7. Check that the live response carries the five security headers set in `vercel.json` ([Security](07b-deployment-configuration.md#security)).

Any failure leaves the previous production deployment live.

### docs-deploy.yml

A merge that changes `docs/` and something else starts two `docs-deploy.yml` runs: one from the push, one from `workflow_run`. GitHub Pages builds every `gh-pages` commit and cancels a build that a newer commit overtakes, so each merge must reach `gh-pages` as one commit. `architecture-gate.sh` decides which run publishes:

- **push run**: publishes only when every changed path is under `docs/`. Then `frontend-ci.yml` does not run, and no `workflow_run` run follows.
- **workflow_run run**: publishes the architecture site when a path is under `docs/` or `scripts/docs/`, together with the coverage report and the SBOM of that same CI run.

The publish job builds the site (`npm run docs:build`), downloads the two artifacts by run id (so they match the tested commit), adds the back-to-docs link to the coverage report (`scripts/ci/injectBackLink.js`), writes a `vercel.json` that turns off Vercel builds of `gh-pages`, and hands the staged tree to `.github/scripts/publish-gh-pages.sh`. The script lays it over `gh-pages` in one commit: `coverage/` and `sbom/` are replaced whole, other files overwrite their namesakes, `.nojekyll` is always kept. It then waits up to five minutes for that commit's "pages build and deployment" run and fails the job if the build fails, is cancelled or does not finish.

Pages removed from `docs/` stay on `gh-pages` until they are deleted there by hand.

## Concurrency

| Group | Where | Behaviour |
|-------|-------|-----------|
| `frontend-ci-<PR number or ref>` | `frontend-ci.yml` | Pull requests cancel their superseded runs; runs on `main` never cancel each other, because each may start a deploy |
| `docs-pr-check-<PR number or ref>` | `docs-pr-check.yml` | Superseded runs are cancelled |
| `frontend-deploy` | `frontend-deploy.yml` | One deploy at a time, `queue: max` |
| `gh-pages-deploy` | publish job of `docs-deploy.yml` | One publish at a time, `queue: max` |

`queue: max` matters for the two publishing groups. Without it GitHub keeps one pending run per group and cancels it when a newer one arrives, which leaves a commit undeployed. With it every run waits its turn and none is cancelled. The `gh-pages-deploy` group is held while `publish-gh-pages.sh` waits for the Pages build, so a publish seconds later cannot overtake a running build.

## Supply Chain

- Every action is pinned to a commit SHA with its version in a comment. Dependabot proposes action and npm updates monthly, grouped, and only once a release is seven days old; npm majors are upgraded by hand.
- Every checkout sets `persist-credentials: false`, so the job token is not left in `.git/config` for later steps.
- Secrets are passed to the steps that use them, never to the job environment (where `npm ci` install scripts could read them) and never on a command line.
- The Vercel CLI is pinned (`vercel@68.2.0`) in both workflows that run it; telemetry is off.
- The SBOM (CycloneDX, runtime dependencies only) is built on every CI run and published from `main` to `https://keglev.github.io/my-portfolio/sbom/sbom.cdx.json`.

## Repository Layout: why the root files are at the root

A repository root fills up with config files, and the honest question about
each is whether it is there because a tool demands it or because nobody moved
it. Every tracked root file in this project is in the first category — each
line below names the tool that requires the location.

This note lives in the deployment chapter rather than the README because
almost every answer is "a build or deploy tool resolves it from here", which
is this chapter's subject. Putting it in the README would also duplicate the
docs site, which the README deliberately does not do.

| File | Why it is at the root |
|---|---|
| `package.json`, `package-lock.json` | npm resolves the project manifest and lockfile from the directory it runs in; `npm ci` reads both. |
| `vite.config.mjs` | Vite's default config lookup. Moving it needs `--config` on every invocation, including the ones inside CI. |
| `index.html` | Vite's build entry, not a static asset — it is the module graph's root, and `root: '.'` in the config points at this directory (it lived in `public/` under Create React App). |
| `vercel.json` | Vercel reads project configuration from the repository root only. |
| `eslint.config.mjs` | ESLint 10 looks for the config upward from each linted file's directory; at the root it is found for every file in the repository. |
| `jsconfig.json` | Editors resolve it from the project root to type-check and offer completions across `src`, `scripts`, and `config`. Never read by the build. |
| `.gitignore` | Applies repository-wide from the root. |
| `.env.example` | Documents the `.env` that Vite loads, and Vite loads `.env` from the project root. Keeping the template beside the real file is the point. |
| `README.md` | GitHub renders the root README on the repository page. |
| `LICENSE` | GitHub's licence detection reads the root. |

Nothing under `src/`, `scripts/`, `config/`, or `docs/` is here for a reason
other than the above. Directories that look like they could be root files
(`config/vitest/`, `scripts/ci/`, `scripts/docs/`) are deliberately nested,
because nothing requires them at the root and grouping them by purpose keeps
the root readable.

Two files the audit questioned are settled, and recorded here so the same
question is not reopened from scratch:

- **`.vercelignore` — removed.** It excluded files from a CLI source upload, and `--prebuilt` deploys upload only `.vercel/output/`, so it governed a payload that no longer exists.
- **`jsconfig.json` — kept.** No build step reads it, but editors do: it is what gives `src`, `scripts`, and `config` working completions and cross-file navigation.

## References

- [ADR-011: Claimant Gates and Tested-Commit Deploys](09-decisions/ADR-011-claimant-gate-and-tested-commit-deploys.md) — why the pipeline has this shape
- [Deployment configuration](07b-deployment-configuration.md) — Vercel settings, secrets and security headers
- [Testing concepts](08c-concepts-testing.md) — test runner configuration and coverage thresholds
- [GitHub Actions: concurrency](https://docs.github.com/en/actions/using-jobs/using-concurrency)
- [GitHub Actions: workflow_run](https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#workflow_run)
- [Vercel CLI documentation](https://vercel.com/docs/cli)
