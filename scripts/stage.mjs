import { copyFile, lstat, mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = join(root, "outputs");
const destination = join(root, "_site");

// Only these files are intended for the public profile.
const publicFiles = [
  "index.html",
  "styles.css",
  "theme.js",
  "assets/cover.svg",
  "assets/vishal.jpeg",
];

async function stage() {
  const temporary = await mkdtemp(join(root, ".stage-"));
  try {
    await mkdir(join(temporary, "assets"));
    for (const name of publicFiles) {
      const input = join(source, name);
      const info = await lstat(input);
      if (!info.isFile() || info.size === 0) {
        throw new Error(`Expected a nonempty regular file at ${name}`);
      }
      await copyFile(input, join(temporary, name));
    }

    // Replace the previous build only after every asset was copied.
    await rm(destination, { recursive: true, force: true });
    await rename(temporary, destination);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}

await stage();
