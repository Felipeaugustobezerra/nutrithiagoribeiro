"use client";

import type { ImageLoaderProps } from "next/image";
import variants from "./image-variants.json";

// URLs point to files generated before export; there is no image server in production.
export default function staticImageLoader({ src, width }: ImageLoaderProps) {
  const match = /^\/image\/([A-Za-z0-9]+)\.webp$/.exec(src);
  const name = match?.[1] as keyof typeof variants | undefined;
  if (!name || !variants[name]) return src;
  const widths: number[] = variants[name];
  const target =
    widths.find((candidate) => candidate >= width) ?? widths[widths.length - 1];
  return `/image/responsive/${name}-${target}.webp`;
}
