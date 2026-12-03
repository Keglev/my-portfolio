# ADR-011: Claimant Gates and Tested-Commit Deploys

[← Decisions index](index.md)

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decision](#decision)
- [Consequences](#consequences)
- [Amendment (2026-12-03)](#amendment-2026-12-03)
- [Amendment: publish gates (2026-12-03)](#amendment-publish-gates-2026-12-03)
- [Amendment: one gh-pages commit per publish (2026-12-03)](#amendment-one-gh-pages-commit-per-publish-2026-12-03)
- [References](#references)

## Status

Accepted (2026-12-02).

Supersedes [ADR-010](ADR-010-four-workflow-dispatch-topology.md).

## Context

The four-workflow topology of ADR-010 had three weaknesses:

- **The deploy did not build the tested commit.** `ci.yml` dispatched
  `deploy.yml` with `--ref main`, so the deploy built whatever `main` was when
  it started. A second push landing in between shipped a commit that had not
  passed CI.
- **Production was deployed twice.** The repository is connected to Vercel's
  Git integration, which also built and deployed `main` on every push, next to
  the prebuilt deploy from GitHub Actions. Whichever finished last was live.
- **The coverage publish could pick the wrong report.** `coverage.yml` took
  the newest successful CI run of any event, which could be a pull-request run.

The same structure also made every documentation-only pull request run the
full test suite, because one workflow owned the only required check.

## Decision

The pipeline follows the claimant pattern used in the inventory-service and
maintenance-assistant repositories.

**Two claimants, two required checks.** `frontend-ci.yml` reports
`build-and-test-frontend`; `docs-pr-check.yml` reports `build-and-test-docs`.
Both run on every pull request, so both checks always report. Their first job
calls the reusable `claimant-gate.yml`, whose script
(`.github/scripts/claimant-gate.sh`) decides from the pull request's diff
whether the family is touched; when it is not, the other jobs are skipped and
the aggregator job passes. The docs family is `docs/`, `scripts/docs/` and the
docs workflows; the frontend family is everything outside `docs/`.
`scripts/docs/` belongs to both, because the docs build runs it and its unit
tests run in the frontend suite.

**Deploys build the tested commit.** `frontend-deploy.yml` and
`docs-deploy.yml` start through `workflow_run` when the frontend CI run of a
push to `main` succeeds. They check out `workflow_run.head_sha` and download
the coverage report of that same run by its id. A push that touches only the
docs family starts `docs-deploy.yml` directly.

**Vercel builds previews, GitHub Actions deploys production.** `vercel.json`
disables Git deployments for `main`; pull requests keep their preview
deployments. Production is built with `vercel build` and uploaded with
`vercel deploy --prebuilt --prod`, using a pinned CLI version and the
production environment variables stored in the Vercel project. `vercel build`
reads `vercel.json`, so redirects and other routing are declared once, for
previews and production alike.

**Shared YAML lint.** Both claimants call the reusable `yaml-lint.yml`, which
parses every YAML file and rejects trailing whitespace and missing final
newlines.

## Consequences

**Positive**

- What reaches production is exactly what CI tested.
- One production deploy per push; previews stay available for review.
- A documentation-only pull request skips the frontend suite, and a code-only
  pull request skips the docs build, while both required checks still report.
- The routing configuration lives in one file.

**Negative**

- The repository ruleset must require `build-and-test-frontend` and
  `build-and-test-docs` instead of `lint-and-test`.
- The production build depends on the Web3Forms key being set in the Vercel
  project's production environment; the deploy checks that it is present.
- `scripts/docs/` changes run both claimants.

## Amendment (2026-12-03)

The Web3Forms key is not taken from the Vercel project. Vercel stores it as a
Sensitive variable and never hands its value to the CLI (`vercel pull` writes
the placeholder `[SENSITIVE]`). `frontend-deploy.yml` therefore builds with the
GitHub secret `VITE_WEB3FORMS_KEY`, checks that it is not empty, and checks
that the built bundle contains it. Vercel keeps its own copy for preview
builds, so a changed key is updated in both places.

## Amendment: publish gates (2026-12-03)

A successful CI run on `main` no longer deploys and republishes in every case.
`frontend-deploy.yml` and `docs-deploy.yml` start with a gate job that diffs
the tested merge against its parent (`.github/scripts/publish-gate.sh`):

- The site deploys unless every changed path is a test, a mock, a tool under
  `scripts/`, a CI file, a docs file or lint and editor config.
- The coverage report and the SBOM are republished unless every changed path
  is a CI file, a docs file, a static asset or site-only configuration.

Both are deny-lists: a path that is not listed, a new one included, publishes.
CI itself still runs in full on every change outside `docs/`, so a change to a
workflow or a script is tested and then stops at the gate. Changes to the
deploy workflows are skipped as well; they are proven with a manual run, which
always deploys and publishes.

## Amendment: one gh-pages commit per publish (2026-12-03)

GitHub Pages builds every commit on `gh-pages` and cancels a build that a newer
commit overtakes. The reports publish wrote the coverage report and the SBOM as
two commits a few seconds apart, so each merge left one cancelled "pages build
and deployment" run; a merge touching `docs/` and code could add a third commit
from the architecture publish.

`docs-deploy.yml` now has one gate job and one publish job. The gate decides
whether this run publishes the reports (`publish-gate.sh reports`) and the
architecture site (`.github/scripts/architecture-gate.sh`). A merge that touches
`docs/` and paths outside it starts two runs; only the `workflow_run` run
publishes then, the push run only for a merge entirely under `docs/`. The
publish job stages everything in one tree and writes it to `gh-pages` as a
single commit (`.github/scripts/publish-gh-pages.sh`), which replaces the
third-party publishing action.

## References

- `.github/workflows/frontend-ci.yml`, `docs-pr-check.yml`,
  `claimant-gate.yml`, `yaml-lint.yml`, `frontend-deploy.yml`,
  `docs-deploy.yml`
- `.github/scripts/claimant-gate.sh`, `.github/scripts/check-yaml.sh`,
  `.github/scripts/publish-gate.sh`, `.github/scripts/architecture-gate.sh`,
  `.github/scripts/publish-gh-pages.sh`
- `vercel.json`
- [GitHub Docs: Events that trigger workflows, `workflow_run`](https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#workflow_run)
- [Vercel Docs: Deploying from CI with `vercel build`](https://vercel.com/docs/cli/build)
