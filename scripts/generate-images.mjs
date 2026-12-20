import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const variants = JSON.parse(
  await readFile(
    new URL("../src/lib/image-variants.json", import.meta.url),
    "utf8",
  ),
);
const destination = new URL("../public/image/responsive/", import.meta.url);
await mkdir(destination, { recursive: true });
for (const [name, widths] of Object.entries(variants)) {
  const source = new URL(`../public/image/${name}.webp`, import.meta.url);
  const input = await readFile(source);
  const metadata = await sharp(input).metadata();
  for (const width of widths) {
    assert(metadata.width >= width, `Não ampliar ${name} acima do original`);
    const output = new URL(`${name}-${width}.webp`, destination);
    const info = await sharp(input)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(fileURLToPath(output));
    assert.equal(info.width, width);
    console.log(
      `${name}-${width}.webp: ${info.width}×${info.height}, ${info.size} bytes`,
    );
  }
}
