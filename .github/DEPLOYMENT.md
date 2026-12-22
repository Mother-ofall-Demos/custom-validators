# Deployment instructions

This guide describes the existing [release workflow](workflows/release.yml) for
[Mother-ofall-Demos/custom-validators](https://github.com/Mother-ofall-Demos/custom-validators).
A deployment publishes `@mother-ofall-demos/custom-validators` to the public npm registry and
then creates a GitHub release.

## Release configuration

| Setting            | Required value                                     |
| ------------------ | -------------------------------------------------- |
| Source branch      | `master`                                           |
| Trigger            | Push a stable version tag, such as `1.0.2`         |
| Tag format         | `MAJOR.MINOR.PATCH`, without a `v` prefix          |
| npm registry       | `https://registry.npmjs.org`                       |
| Package access     | `public`                                           |
| GitHub environment | `npm`                                              |
| Authentication     | npm trusted publishing through GitHub Actions OIDC |

The tag must match `package.json`'s `version`, `package-lock.json`'s `version`, and
`package-lock.json`'s `packages[""].version`. Its commit must be an ancestor of `origin/master`.
The workflow does not support prerelease tags or a manual dispatch trigger.

## Verify account settings before releasing

These are required settings, not confirmation that they have already been configured.

1. Ensure the npm account managing the package has permission to publish under the
   `@mother-ofall-demos` npm scope. GitHub organization membership alone does not grant npm access.
2. In the GitHub repository, open **Settings → Environments** and ensure an environment named
   exactly `npm` exists. If it has reviewers or deployment restrictions, satisfy those rules
   when releasing.
3. On the [npm package page](https://www.npmjs.com/package/@mother-ofall-demos/custom-validators),
   open **Settings → Trusted publishing** and verify a GitHub Actions publisher with these values:

    | Field                | Value                                |
    | -------------------- | ------------------------------------ |
    | Organization or user | `Mother-ofall-Demos`                 |
    | Repository           | `custom-validators`                  |
    | Workflow filename    | `release.yml`                        |
    | Environment          | `npm`                                |
    | Allowed action       | Direct publishing with `npm publish` |

    Enter only the workflow filename, without `.github/workflows/`.

The publish job already grants `id-token: write`, uses GitHub-hosted runners, and installs npm 11.
An `NPM_TOKEN` secret and a local `npm login` are not required for this workflow. A new trusted
publisher must complete its first successful publication within two days; recreate it if it
expires. See [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/).

## 1. Merge changes into develop

Merge the feature branch (or other branch containing the changes) into `develop` through its
pull request, as described in [CONTRIBUTING.md](CONTRIBUTING.md). The pull request must be merged,
not merely closed without merging, before preparing the release.

## 2. Create the release branch from develop

Run commands from the repository root with a clean working tree. The commands below use `1.0.2`
as an example only. Replace it consistently with the intended unused stable version.

```sh
git status --short
git switch develop
git pull --ff-only origin develop
git switch -c release/1.0.2
nvm use
npm ci
npm view @mother-ofall-demos/custom-validators versions --json --registry=https://registry.npmjs.org
```

Stop if the registry query fails: a network or authentication failure does not establish that a
version is available. Proceed only if the intended version is absent from the returned list.
Prepare the version on `release/1.0.2`:

```sh
npm version 1.0.2 --no-git-tag-version
npm run format
npm run lint
npm run test:lint
npm run tsc
npm run test:coverage
npm run build
npm pack --dry-run
```

Review the manifest and lockfile changes and the package contents shown by the dry run.
Commit the version changes and push the release branch:

```sh
git add package.json package-lock.json
git commit -m "Release 1.0.2"
git push -u origin release/1.0.2
```

## 3. Merge release pull requests into develop and master

Create two pull requests from the same `release/x.x.x` branch using these exact title patterns:

| Head branch     | Base branch | Pull request title         |
| --------------- | ----------- | -------------------------- |
| `release/x.x.x` | `develop`   | `Release/x.x.x to develop` |
| `release/x.x.x` | `master`    | `Release/x.x.x to master`  |

For the example version, use head branch `release/1.0.2` with titles
`Release/1.0.2 to develop` and `Release/1.0.2 to master`.

Wait for checks and any required reviews, then merge both pull requests. Keep the release branch
available until both are merged. Closing a pull request without merging does not complete this
step. Both target branches must contain the release changes before creating the tag.

Do not publish this version locally: GitHub Actions will publish it when you push its tag.

## 4. Create and push the tag after both pull requests are merged

Check out the merged release on `master`:

```sh
git switch master
git pull --ff-only origin master
git status --short
node --input-type=module -e "import fs from 'node:fs'; console.log(JSON.parse(fs.readFileSync('package.json', 'utf8')).version);"
```

Confirm the working tree is clean, the checked-out commit contains the intended release changes,
and the printed version matches the version you prepared. Check the registry again:

```sh
npm view @mother-ofall-demos/custom-validators versions --json --registry=https://registry.npmjs.org
```

Proceed only if the intended version is absent from the returned list. Create the tag on the
merged release commit on `master`. If `master` has advanced beyond that commit, select the
intended release commit before tagging rather than tagging unrelated later changes.
For the `1.0.2` example:

```sh
git tag 1.0.2
git push origin 1.0.2
```

Pushing the tag starts the release. Do not also run `npm publish` for this version.

## Monitor and verify

Open [GitHub Actions → Release](https://github.com/Mother-ofall-Demos/custom-validators/actions/workflows/release.yml)
and select the run for your tag. The workflow performs these jobs in order:

1. **Validate release tag:** verifies package destination, names, versions, tag syntax, and
   membership in `master` history.
2. **Release checks:** runs formatting, type checking, 100% coverage, builds, and packed consumer
   checks on Node.js 22.12.0 and the version in `.nvmrc`, plus linting and lint-rule tests on the
   `.nvmrc` version. Consumer checks cover JavaScript import, Node.js require, and TypeScript entry points.
3. **Publish to npm:** downloads the verified `npm-package` tarball and publishes it with public
   access using OIDC. Complete any GitHub environment approval if configured.
4. **Create GitHub release:** creates a release for the tag with generated notes.

For the `1.0.2` example, verify the registry result:

```sh
npm view @mother-ofall-demos/custom-validators@1.0.2 version dist.integrity --registry=https://registry.npmjs.org
```

Confirm the corresponding tag appears on the
[GitHub releases page](https://github.com/Mother-ofall-Demos/custom-validators/releases).

## Handle a failed release

### npm reports that the version is already published

For an error such as `You cannot publish over the previously published versions: 1.0.1`,
check the exact version:

```sh
npm view @mother-ofall-demos/custom-validators@1.0.1 version dist.integrity --registry=https://registry.npmjs.org
```

If it is published, retrying the publish job cannot overwrite it. npm does not permit reuse of
published package/version combinations, including after unpublishing. See
[npm publish](https://docs.npmjs.com/cli/v11/commands/npm-publish/).

If the published package is the intended release, publication is complete. Check separately
whether its GitHub release exists: the workflow creates that only after its publish job succeeds.
If needed, create the missing GitHub release from the existing tag using the repository's
**Releases → Draft a new release** interface; select that existing tag and generate release notes.
Do not move the tag or republish the package to create release notes.

If additional or corrected package contents are needed, prepare a new unused version and tag
using the steps above.

### Authentication or environment failure

Verify the account settings above, especially the exact owner, repository, workflow filename,
environment, direct-publish permission, and any publisher expiry. A 404 alone does not prove a
version is available; trusted-publisher configuration mismatches can also cause authentication
failures. After correcting settings, retry only if the version was not published.

### npm succeeded but GitHub release creation failed

Verify the exact npm version first. Re-run only the failed GitHub release job using GitHub's
**Re-run failed jobs** option, or create the missing release from the existing tag in the GitHub
interface. Re-running the successful publish job will encounter the duplicate-version error.

### Validation or quality checks failed

Read the failing job's logs and correct the cause. If the source needs changes after a tag was
pushed, prepare a new release commit and unused version/tag rather than moving the existing tag.
