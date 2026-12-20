"use client";
import { FadeIn } from "@/components/shared/fade-in";
import { ButtonLink } from "@/components/ui/button-link";

export function HeroCTA() {
  return (
    <FadeIn immediate>
      <div
        className="
          mt-10

      grid

      grid-cols-2
      gap-3

      max-w-125
        "
      >
        <ButtonLink
          href="https://wa.me/5581996051733?text=Olá%20Thiago,%20gostaria%20de%20saber%20mais%20sobre%20a%20consultoria."
          target="_blank"
          rel="noreferrer"
          className="min-w-0 px-3 text-sm sm:px-8 sm:text-base"
          aria-label="Solicitar consultoria personalizada"
          event="click_consultoria"
          eventSource="hero"
        >
          CONSULTORIA
        </ButtonLink>
        <ButtonLink
          href="#results"
          className="min-w-0 px-3 text-sm sm:px-8 sm:text-base"
          event="click_resultados"
          eventSource="hero"
          variant="secondary"
          aria-label="Ver resultados"
        >
          RESULTADOS
        </ButtonLink>
      </div>
    </FadeIn>
  );
}
