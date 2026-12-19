import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright";
import axe from "axe-core";

const directory = process.env.PROFILE_DIR ?? "outputs";
const profile = new URL(`../${directory}/index.html`, import.meta.url).href;
const contacts = {
  "Email me": "mailto:vishal.rsn21@gmail.com",
  LinkedIn: "https://www.linkedin.com/in/vishalsn/",
  GitHub: "https://github.com/VishalS-HK",
};

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(async () => browser?.close());

async function openCard(t, width, height, colorScheme) {
  const page = await browser.newPage({
    viewport: { width, height },
    colorScheme,
    reducedMotion: "reduce",
  });
  t.after(() => page.close());
  await page.goto(profile);
  return page;
}

const sizes = [
  [320, 568],
  [375, 700],
  [768, 1024],
  [1440, 900],
];

for (const [width, height] of sizes) {
  for (const theme of ["light", "dark"]) {
    test(`${width}×${height} in ${theme} mode`, async (t) => {
      const page = await openCard(t, width, height, theme);
      const card = page.getByRole("article", { name: "Vishal S." });
      assert.ok(await card.isVisible());
      assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
      assert.equal(await card.getByRole("listitem").count(), 3);

      const overflow = await page.evaluate(() =>
        document.documentElement.scrollWidth > innerWidth
      );
      assert.equal(overflow, false, "Page has horizontal overflow");
      const images = await card.getByRole("img", { includeHidden: true }).count();
      assert.ok(images > 0);
      assert.ok(await page.evaluate(() =>
        Array.from(document.images).every(image => image.naturalWidth > 0)
      ));

      const nav = card.getByRole("navigation", { name: "Contact Vishal" });
      for (const [name, href] of Object.entries(contacts)) {
        const link = nav.getByRole("link", { name });
        assert.equal(await link.getAttribute("href"), href);
        const box = await link.boundingBox();
        assert.ok(box && box.height >= 44 && box.width >= 44, name);
        assert.ok(box.x >= 0 && box.x + box.width <= width, name);
      }

      await page.addScriptTag({ content: axe.source });
      const results = await page.evaluate(async () => {
        const { violations, passes } = await window.axe.run();
        return {
          contrastChecked: passes.some(rule => rule.id === "color-contrast"),
          failures: violations.map(rule => ({
            rule: rule.id,
            targets: rule.nodes.map(node => node.target),
          })),
        };
      });
      assert.deepEqual(results.failures, []);
      assert.ok(results.contrastChecked, "Text contrast was not checked");
    });
  }
}

test("keyboard focus follows the visible controls and the theme survives reload", async t => {
  const page = await openCard(t, 375, 700, "light");
  const toggle = page.getByRole("button", { name: "Dark mode" });
  const links = Object.keys(contacts).map(name => page.getByRole("link", { name }));

  for (const control of [toggle, ...links]) {
    await page.keyboard.press("Tab");
    assert.ok(await control.evaluate(element =>
      element === document.activeElement &&
      element.matches(":focus-visible") &&
      parseFloat(getComputedStyle(element).outlineWidth) >= 2
    ), "Expected keyboard focus with a visible outline");

    if (control === toggle) {
      await page.keyboard.press("Space");
      assert.equal(await toggle.getAttribute("aria-pressed"), "true");
    }
  }

  await page.reload();
  assert.equal(await toggle.getAttribute("aria-pressed"), "true");
  await toggle.press("Enter");
  assert.equal(await toggle.getAttribute("aria-pressed"), "false");
});
