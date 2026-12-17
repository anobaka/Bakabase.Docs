# Publishing illustrated releases

Push reviewed site changes to `main`. The Publish website workflow deploys to
Pages from that branch. It also checks the public Bakabase release history
at minutes 17 and 47 each hour. Choose **Run workflow** on `main` to refresh
sooner. No cross-repository write credentials or pull request permissions are
needed.

## Preparing an update

1. Add reviewed, bilingual copy to `stories.json`, keyed by the main Bakabase
   issue number. Use the existing entry as an example. Each change contains
   the issue number, two titles, then two descriptions (Chinese first).
   The main PR should link every included issue with a GitHub closing keyword.
2. Put public, sanitized screenshots under `imgs/v25/`. Each gallery item has
   a lower-case filename and two localized captions. Use up to eight PNG,
   JPEG (.jpg) or WebP files of at most 4 MiB each. Check the layout on a
   phone and on a wide screen.
3. Run `node --test _tests/*.test.cjs`. Use a full checkout and the commands
   below to preview the generated site before pushing. The destination must
   be a new directory outside your checkout.

```sh
gh api --paginate --slurp 'repos/anobaka/Bakabase/releases?per_page=100' > "$WORK/releases.json"
node _automation/build.cjs "$WORK/releases.json" "$WORK/public"
python3 -m http.server 8080 --bind 127.0.0.1 --directory "$WORK/public"
```

The builder matches the issue links emitted by the release workflow. All
issues in a story must appear together. It reads the published tag, full
target revision, channel and Shanghai publication date from GitHub. The first
matching release per channel gets the story. When stories coincide, the
first supplies the headline, all changes are included and the gallery uses
the first eight images in release order. Unmatched releases retain their
original Markdown notes in Bakabase.

The checked-in `assets/releases.json` contains editorial overrides and
historical releases. These take precedence over generated entries. Keep
previous stories and screenshots in Git so a fresh build can reproduce
them. After the first publication, move an entry to the editorial file if
it needs to survive a later change to the upstream release text. Only the
deployment artifact contains the assembled manifest. Validate its version
and revision at https://www.bakabase.com/assets/releases.json after deployment.
If a build fails, the previous website stays live and app releases can
continue independently.
