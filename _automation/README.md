# Publishing illustrated releases

Both publishers select reviewed, bilingual stories by Bakabase issue number.
They keep their own version numbers, dates and original Markdown. The app and the LAN publisher share a bounded feed of illustrated notes.
The website also lists releases that have no illustrated story.

## Preparing a change

1. In the application commit, include a closing keyword such as `Closes #123`.
   A merge PR number by itself does not describe the issues in that PR.
2. Add one entry per issue to `stories.json`. Include only text meant for
   users. A change row contains the issue number, Chinese and English titles,
   then Chinese and English descriptions. Several rows may describe one issue.
3. Prepare new screenshots using the [screenshot command](#screenshots-and-sizes). Put sanitized public screenshots in `imgs/v25/`. Use lower-case filenames,
   localized captions, and PNG, JPEG (.jpg) or WebP files up to 4 MiB each.
   Check the images on a phone and a wide screen.
4. Run `node --test _tests/*.test.cjs`. Push reviewed changes to `main`.
   The local publisher can read that commit before Pages goes live.

A minimal story looks like this.

```json
{
  "123": {
    "priority": 80,
    "changes": [
      [123, "按页码跳转", "Jump to a page", "输入页码即可回到上次浏览的位置。", "Enter a page number to return to your place."]
    ]
  }
}
```

Optional fields include `title`, `short`, `intro` and `announcement` as Chinese
and English pairs. The highest priority (0 through 100) supplies the lead.
Use `gallery` for up to eight `[filename, Chinese caption, English caption]`
rows, or `demo` for a built-in illustration. The existing readers support one
visual area. The highest-ranked visual selects a demo or a combined gallery
of up to eight distinct images. Every matching issue keeps its text. Supported
demos are `collection`, `copy`, `marks`, `devices` and `changelog`. In-app
shortcuts remain limited to supported official post-install demos.

## Release-level copy

`editions.json` optionally supplies the title, introductory text, short label,
announcement, demo or gallery order for a bare public version. Its `issues`
list specifies the exact illustrated set and its order. Extra issues with no
story are ignored. If the set changes, the publisher builds an introduction
from the actual stories. A local build can use a unique matching edition on
the same channel and major/minor line. Split or combined releases get their
own summary. Never assume a fixed offset between the two version numbers.

A publisher can provide a private overrides file with `stories`, `editions`
and `links` in the same formats. A local edition is keyed by the actual local
version. Keep private overrides outside this repository. Any selected text
and images become visible to everyone who can read the feed.

## Public history

The application release workflow computes the previous eligible release
through the current commit, including merged branches and linked PRs.
`build.cjs` reads the resulting issue links in the published release body.
Matching issues receive the reviewed bilingual story and screenshots. Repeated
labels are deduplicated within a version. A stable release can cover issues
previously seen in betas.

The published `assets/releases.json` keeps the app's illustrated format and
1 MiB limit. The website's `assets/catalog.json` indexes all supported public
GitHub releases by publication date. Entries without illustrations point to
per-release `assets/notes/<digest>.json` files with the original Markdown and
its safe HTML rendering. An empty release still links to its GitHub assets.
The home page and download dialog read `assets/latest.json` so the current
beta and stable releases never depend on illustration coverage.

After a public release, the application sends a workflow dispatch to
`publish.yml` on `main` with `target=changed`. The `docs-dispatch` GitHub
environment in the application repo limits `DOCS_DISPATCH_TOKEN` to the
release branches and main. It needs Actions write permission on Bakabase.Docs.
The workflow also runs on relevant pushes and checks for missed releases at
minutes 17 and 47 of each hour. Each host exposes an `assets/site-build.json`
fingerprint of the website inputs, complete timeline and illustrated entries.
Changing only the Cloudflare staging rules affects
only the backup fingerprint. When both are current, scheduled checks skip
package installation, tests, image generation and publication. A later
check can repair a stale destination independently. Unreachable hosts are
retried on the next poll. Use **Run workflow** on `main` with `changed` to
check again, or force a rebuild with `github`, `cloudflare` or `both`.

To preview
with a full checkout, set `WORK` to an existing temporary directory outside
this repository, with a fresh destination for `public`.

```sh
npm ci --ignore-scripts --no-audit --no-fund
gh api --paginate --slurp 'repos/anobaka/Bakabase/releases?per_page=100' > "$WORK/releases.json"
node _automation/build.cjs "$WORK/releases.json" "$WORK/public"
npm run images -- "$WORK/public"
node _automation/size-report.cjs "$WORK/public" "$(git rev-parse HEAD~1)"
python3 -m http.server 8080 --bind 127.0.0.1 --directory "$WORK/public"
```

## Screenshots and sizes

Use Node 24 with the locked dependencies installed as above. Capture safe
sample content and review it at full size before committing. Use a unique
lowercase stem and leave off the extension.

```sh
npm run screenshot -- "$WORK/my-capture.png" imgs/v25/my-feature-1234-cn
```

The command strips metadata and picks the smaller lossless encoding, preferring
WebP on a tie. It refuses to replace existing illustrations. Put only the
returned file into Git and use its exact name in the bilingual gallery.
Existing PNG, JPEG and WebP URLs must continue to return the original bytes
directly for installed clients and local release publishers.

The publication step creates responsive previews in the fresh output directory.
Keep derivatives out of Git. Check that the guide loads one active step and
uses the full screenshot on zoom. Verify both themes on the home page.

The Actions summary reports the generated site's uncompressed size, tracked
files, GitHub's repository size estimate and image changes since the push or
PR base. The estimate includes history and may lag. Advisory thresholds are
500 MB for planning storage, 800 MB for reviewing headroom, 1 MB for a new
or updated image and 10 MB per batch. All units are decimal. An unavailable
base produces an unknown delta. A reporting outage does not prevent publication.

## Local history

The [feed publisher](https://github.com/anobaka/Bakabase/tree/main/scripts/changelog)
runs the installed `local.cjs` with an offline build repository and JSON input.
`ranges.cjs` computes `previous..current` separately for each published local
build. Stable builds use a stable predecessor. Missing bounds, non-ancestor
commits and unavailable history never expand to the whole repository.

When a closing keyword exists only in a PR description, add the corresponding
public commit and issue numbers to `links.json`. Use the private overrides
file for private associations. Each association is applied only when that
commit is inside the actual range. The publisher sends no private commit
information to GitHub or the website.

Website and GitHub links are optional. The local publisher adds them only
when the public commit, version series, channel and illustrated issue set
match. Rebuild after editorial corrections without replacing installation
packages. Deploy updated tooling separately when the assembler or schema
changes.

## Maintaining the bilingual guides

Edit the paired Chinese and English article data in `_automation/handbook/`.
The shared renderer writes the directories, articles, search indexes, HTML
metadata, alternate languages and sitemap. Keep each public slug stable.
Generated HTML is checked in so a local static server can preview the site
without fetching the release list. The Pages build renders the guides again
with the current release snapshot.

- `manual.cjs` contains installation and configuration guides.
- `practices.cjs` contains the collection examples. Keep the chapter links in
  both application `docs/best-practices*.md` indexes aligned with these URLs.
- `walkthrough.cjs` defines the annotated screens. Pair each screenshot with
  the corresponding controls and check the labels at mobile widths.
- `exercises.cjs` holds the selectable examples. Check each outcome against
  the paired article and illustration before changing it.
- Body fragments are trusted editorial HTML. Use `{{root}}` for static assets
  and `{{lang}}` for localized page links. Do not embed user-provided HTML,
  inline scripts, credentials, local paths or third-party tracking code.
  Use the same heading IDs in both languages to preserve fragment links.

Run the renderer and tests from the root, then check dark and light themes,
language switching, search, overlays and a narrow viewport over HTTP.

```sh
node _automation/render-site.cjs
node --test _tests/*.test.cjs
```

Publish the site before merging README links to newly added website paths.
The legacy Docsify routes are retained for existing bookmarks.

## Cloudflare Pages backup

The [mirror](https://mirror.bakabase.com/) and [independent fallback](https://bakabase-mirror.pages.dev/) share the Direct
Upload project `bakabase-mirror`. It shares the GitHub Pages artifact,
including its exact release manifest and images. The two deployment jobs run
independently. A failed backup check stays visible in Actions and cannot
cancel the primary deployment. Pull requests stage and test the site without
deployment secrets.

Keep `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in the repository's
`cloudflare-pages` environment, restricted to the `main` branch. Grant only
Pages Write for the intended account and rotate the token in the same
environment. Only the Wrangler upload step receives these values. Set the
repository variable `PAGES_MIRROR_ENABLED` to `true` when both secrets are
ready. Unset it to pause the mirror without interrupting GitHub Pages. The backup
omits CNAME and adds a noindex header and a real 404 page. The analytics
client runs only on the official origin.

After upload, verify the fingerprint, localized pages, manifest, screenshots
and missing-file response against the prepared output. Compare both sites
using the same revision and test locations. For a local staging rehearsal
after the build above, use a fresh destination.

```sh
node _automation/compare.cjs "$WORK/public" "$WORK/comparison"
```
