"use client";

import { focusSection } from "@/lib/utils/focus-section";

export function SkipLink() {
  return (
    <a
      href="#main-content"
      onClick={() => focusSection("main-content")}
      className="skip-link rounded-full bg-[#72F5C8] px-5 py-3 font-semibold text-black"
    >
      Pular para o conteúdo
    </a>
  );
}
