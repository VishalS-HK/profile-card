import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const script = readFileSync(new URL("../outputs/theme.js", import.meta.url), "utf8");

function loadPage({ dark = false, saved = null, blocked = false } = {}) {
  const root = { dataset: {} };
  const system = new EventTarget();
  system.matches = dark;
  const button = new EventTarget();
  button.hidden = true;
  button.setAttribute = (key, value) => { button[key] = value; };

  const document = new EventTarget();
  document.documentElement = root;
  document.getElementById = (id) => {
    assert.equal(id, "theme-toggle");
    return button;
  };

  const localStorage = {
    getItem() {
      if (blocked) throw new Error("Storage unavailable");
      return saved;
    },
    setItem(key, value) {
      if (blocked) throw new Error("Storage unavailable");
      assert.equal(key, "profile-theme");
      saved = value;
    },
  };

  runInNewContext(script, {
    document,
    localStorage,
    window: { matchMedia: () => system },
  });
  document.dispatchEvent(new Event("DOMContentLoaded"));

  return {
    click: () => button.dispatchEvent(new Event("click")),
    saved: () => saved,
    setSystemDark(value) {
      system.matches = value;
      system.dispatchEvent(new Event("change"));
    },
    expectTheme(theme) {
      assert.equal(root.dataset.theme, theme);
      assert.equal(button.hidden, false);
      assert.equal(button["aria-pressed"], String(theme === "dark"));
    },
  };
}

test("ignores invalid preferences and follows system changes", () => {
  const page = loadPage({ saved: "invalid" });
  page.expectTheme("light");
  page.setSystemDark(true);
  page.expectTheme("dark");
});

test("a manual choice survives reload and takes priority over system changes", () => {
  const page = loadPage({ dark: true });
  page.click();
  page.expectTheme("light");
  assert.equal(page.saved(), "light");
  const reopened = loadPage({ dark: true, saved: page.saved() });
  reopened.expectTheme("light");
  reopened.setSystemDark(false);
  reopened.setSystemDark(true);
  reopened.expectTheme("light");
});

test("both toggle directions work with blocked storage", () => {
  const page = loadPage({ blocked: true });
  page.click();
  page.expectTheme("dark");
  page.click();
  page.expectTheme("light");
});
