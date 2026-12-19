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
