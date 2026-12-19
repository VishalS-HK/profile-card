# profile-card
AveFold | Software Engineer Practical Assignment

## Testing

Use Node.js 22 or later. Run these commands from the repository root.

```sh
npm ci
npm test
npx playwright install chromium --only-shell
npm run test:browser
```

The browser suite opens the local HTML file in headless Chromium.
It checks both themes at four viewport sizes, runs axe accessibility
checks, and exercises keyboard navigation and saved theme preferences.
It verifies contact destinations without opening external sites or email.

For a manual screen reader check, navigate by headings and confirm that
the skills list announces three items. Tab through the theme button and
contact links, checking that each control has a visible focus outline.

## GitHub Pages

Pull requests targeting `main` run unit tests and browser checks.
Only a push to `main` or a manual run on `main` can publish the card.
The deployment job uses the artifact from the successful test job.

### First deployment

1. Open repository Settings → Pages.
2. Under Build and deployment, choose GitHub Actions as the source.
3. Merge the workflow into `main`.
4. Open Actions → Profile card and follow the deployment URL after it succeeds.

If Pages was enabled after the merge, use Run workflow on `main`.
The published site includes the portrait, email address and social links.
Review those details before enabling public hosting.

### Check the release locally

After installing the test dependencies, run these commands from the
repository root on macOS or Linux.

```sh
npm run stage
PROFILE_DIR=_site npm run test:browser
```

The staging script replaces the generated `_site` directory on each run.
Keep source files in `outputs`. When adding a new public asset, include
its relative path in the list in `scripts/stage.mjs`. Use relative URLs
so assets resolve under the repository's GitHub Pages subdirectory.

### Troubleshooting

- If testing fails, inspect the first failing step in the Actions log.
  The previous deployment stays live.
- If deployment fails, check the Pages source and the branch rules for
  the `github-pages` environment before rerunning the workflow.
- To restore an earlier version, revert the relevant change through a
  pull request. Merging the revert runs the same checks before publishing.
