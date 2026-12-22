# Releasing

Consumers install the library from `release/x.y.z` branches, which hold only the
contents of `dist/ngx-flowchart`. Nothing is published to npm, and no checks run
automatically, so every step below is manual.

The commands assume that `upstream` points at `thingsboard/ngx-flowchart`.

## 1. Prepare the version

On a development branch (not named `release/...`), set the new version in:

- `package.json`
- `projects/ngx-flowchart/package.json`
- the install example in `projects/ngx-flowchart/README.md`

## 2. Check and build

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm test
pnpm build
pnpm ng build ngx-flowchart-demo --configuration production
```

`dist/ngx-flowchart` is committed. If `git status` shows changes there, commit them
together with the sources. Do not commit `dist/ngx-flowchart-demo`.

Then open a pull request to `master` and merge it.

## 3. Publish the release branch

Each release branch continues the previous one. Set both versions first:

```bash
PREV=4.2.0
NEXT=4.2.1

git fetch upstream
git switch --detach upstream/master
pnpm install --frozen-lockfile
pnpm build
git diff --exit-code -- dist/ngx-flowchart
```

The last command must print nothing. Otherwise the committed build is outdated: go back
to step 2.

```bash
git worktree add --no-track -b release/$NEXT ../ngx-flowchart-release upstream/release/$PREV
rsync -a --checksum --delete --exclude=.git --exclude=.gitignore --exclude=.npmignore \
  dist/ngx-flowchart/ ../ngx-flowchart-release/
git -C ../ngx-flowchart-release add -A
git -C ../ngx-flowchart-release commit -m "Release $NEXT"
git -C ../ngx-flowchart-release push upstream release/$NEXT
git worktree remove ../ngx-flowchart-release
```

`--checksum` matters: `4.2.0` and `4.2.1` have the same length, so without it `rsync` can
take a changed file for an unchanged one.

Do not rewrite a published release branch, because consumer lockfiles point at its
commits. Release a new version instead.

## 4. Update ThingsBoard

Get the full commit hash of the release:

```bash
git ls-remote https://github.com/thingsboard/ngx-flowchart.git release/$NEXT
```

Put it into `ui-ngx/package.json`:

```json
"ngx-flowchart": "https://github.com/thingsboard/ngx-flowchart/archive/<commit-hash>.tar.gz"
```

Use the commit hash rather than the branch name: the lockfile stores the checksum of the
archive, which changes whenever the branch does. The same line works with yarn and pnpm,
and downloads only the built files instead of cloning the repository.

Run `yarn install` and commit `package.json` together with `yarn.lock`.

## 5. Check the rule chain editor

In ThingsBoard, at least:

- drag a node, a note, and a large selection;
- create a connection and move its end to another node;
- resize a note;
- save, reload the page, and compare the result.
