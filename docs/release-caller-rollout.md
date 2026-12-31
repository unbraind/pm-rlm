# Pinned Daily Release rollout

The package delegates release execution to the pm-ops revision pinned in
[the caller](../.github/workflows/release.yml). Dependabot maintains that pin.
The package permits empty changelog sections in generation, checking and release notes.

Package-owned inputs: `{"reconcile-only":"${{ (github.event_name == 'schedule' && github.event.schedule == '41 * * * *') || inputs.retire-unpublished == true }}","retire-unpublished":"${{ github.event_name == 'workflow_dispatch' && inputs.retire-unpublished == true }}","release-enabled":"${{ github.repository == 'unbraind/pm-rlm' && github.ref == 'refs/heads/main' && vars.PM_RELEASE_APPROVED == 'true' }}"}`. Existing daily schedules
are retained, with canonical hourly reconciliation where scheduled releases exist.

The caller contracts replace assertions about removed private release implementation.
Implementation behavior belongs to the pinned pm-ops release harness. Package-owned
approval, script and permission contracts remain checked locally.
Only the orchestrator merges, dispatches and verifies publication.

Tracking: [pm-rlm-epic](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/epics/pm-rlm-a1ih.toon)

## Diagnose an exchange 404

The November 14 release stopped when npm returned HTTP 404 during the authenticated
exchange for `pm-rlm`. The job skipped the release metadata merge, npm publish and
tag push. Public registry history dates `pm-rlm@2026.10.18` to October 26.
[Failed preflight](https://github.com/unbraind/pm-rlm/actions/runs/43586307784/job/132450529089) · [Package history](https://registry.npmjs.org/pm-rlm)

If a release reports `OIDC token exchange error - package not found`, check the
public listing independently. This read-only diagnostic preserves the failed
exchange status for every lookup outcome.

```sh
(
  status=$(curl -q -sS --max-time 15 -o /dev/null -w '%{http_code}' https://registry.npmjs.org/pm-rlm) || status=unavailable
  echo 'OIDC exchange refused.'
  case "$status" in
    200) echo 'pm-rlm is publicly listed. Check the trusted publisher for this caller.' ;;
    404) echo 'The public registry also returned 404. Check the package name and registry.' ;;
    *)   echo "Public package availability is unknown (lookup: $status)." ;;
  esac
  exit 1
)
```

The package owner can compare the npm settings with the caller. npm checks the
calling workflow filename. The shared `request` and `release` jobs use GitHub's short-lived identity
with `id-token: write`. A successful exchange verifies the identity. Direct
publication also requires the `npm publish` allowed action.
[Package setup](../README.md) · [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)

On November 26 this package passed the preflight in both jobs. The release job
then published `pm-rlm@2026.11.26`. [Request job](https://github.com/unbraind/pm-rlm/actions/runs/45823447439/job/139945314832) · [Release job](https://github.com/unbraind/pm-rlm/actions/runs/45852072069/job/140022430632)

The registry's provenance statement identifies
`unbraind/pm-rlm/.github/workflows/release.yml` on `refs/heads/main` for
`pm-rlm@2026.11.26`. For a later release, verify its own preflight and publish
steps before reporting delivery. The November 14 job leaves the cause of its
refusal undetermined. [November 26 registry attestation](https://registry.npmjs.org/-/npm/v1/attestations/pm-rlm@2026.11.26)

## Verify a local archive

`npm run test:install` exercises packed npm and Bun consumers. Each creates an
SDK run and queries its closed call with `pm rlm tree --json`. Use `npx pm` or
`bunx --bun pm` to invoke the installed host. pm-rlm has no standalone executable.

From a source checkout, use this recipe to verify the packed archive in a fresh
consumer directory.

```sh
(
  npm ci || exit 1
  tarball=$(npm pack --silent) && test -n "$tarball" && test -f "$tarball" || exit 1
  packed_version=$(node -p 'require("./package.json").version') || exit 1
  archive="$(pwd)/$tarball"
  consumer=$(mktemp -d -t pm-rlm.XXXXXX) && test -n "$consumer" && cd "$consumer" || exit 1
  npm install "$archive" @unbrained/pm-cli || exit 1
  npx --no-install pm init rlm --defaults --agent-guidance skip || exit 1
  npx --no-install pm package install ./node_modules/pm-rlm || exit 1
  npx --no-install pm rlm --help || exit 1
  installed_version=$(node -p 'require("./node_modules/pm-rlm/package.json").version') || exit 1
  test "$installed_version" = "$packed_version" || {
    printf 'Expected version %s, installed %s.\n' "$packed_version" "$installed_version" >&2
    exit 1
  }
)
```
