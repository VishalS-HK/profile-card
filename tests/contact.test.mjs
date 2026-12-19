import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const page = new URL("../outputs/index.html", import.meta.url);
const html = readFileSync(page, "utf8");

const destinations = new Map([
  ["Email me", "mailto:vishal.rsn21@gmail.com"],
  ["LinkedIn", "https://www.linkedin.com/in/vishalsn/"],
  ["GitHub", "https://github.com/VishalS-HK"],
]);

test("contact navigation pairs each visible label with its destination", () => {
  const nav = html.match(/<nav\b[^>]*class="contact-links"[^>]*>(.*?)<\/nav>/s);
  assert.ok(nav, "Missing contact navigation");
  assert.match(nav[0], /aria-label="[^"]+"/);

  const links = new Map();
  for (const [, href, content] of nav[1].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)) {
    const label = content.replace(/<svg\b.*?<\/svg>/gs, "").trim();
    assert.ok(!links.has(label), "Duplicate contact link: " + label);
    links.set(label, href);
  }

  assert.deepEqual(links, destinations);
});

test("the portrait loads from a local JPEG without camera metadata", () => {
  const portrait = html.match(/<img\b[^>]*class="profile-avatar"[^>]*>/);
  assert.ok(portrait, "Missing profile photo");
  assert.match(portrait[0], /alt="Vishal S\."/);

  const src = portrait[0].match(/src="([^"]+)"/)?.[1];
  assert.ok(src, "Missing portrait source");
  const url = new URL(src, page);
  assert.equal(url.protocol, "file:");

  const photo = readFileSync(url);
  assert.equal(photo.readUInt16BE(0), 0xffd8);
  assert.equal(photo.readUInt16BE(photo.length - 2), 0xffd9);
  assert.equal(photo.includes("Exif\0\0"), false);
});
