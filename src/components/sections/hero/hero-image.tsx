import Image from "next/image";

import { FadeIn } from "@/components/shared/fade-in";

export function HeroImage() {
  return (
    <FadeIn immediate>
      <div
        className="
          relative

          mx-auto

          mt-10

          max-w-[320px]

          lg:mt-0
          lg:max-w-none
        "
      >
        <div
          className="
            absolute
            inset-0

            rounded-[40px]

            bg-[#72F5C8]/20

            blur-3xl
          "
        />

        <div
          className="
            relative

            overflow-hidden

            rounded-[40px]

            border
            border-white/10

            bg-white/5

            backdrop-blur-xl
          "
        >
          <Image
            src="/image/image2.webp"
            alt="Thiago Ribeiro"
            width={1254}
            height={1254}
            sizes="(min-width: 1280px) 568px, (min-width: 1024px) calc((100vw - 144px) / 2), (min-width: 368px) 320px, calc(100vw - 48px)"
            className="
              h-auto
              w-full

              object-cover
            "
            fetchPriority="high"
            preload
          />
        </div>
      </div>
    </FadeIn>
  );
}
