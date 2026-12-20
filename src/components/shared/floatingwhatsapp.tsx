"use client";

import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";

import { FaWhatsapp } from "react-icons/fa";

export function FloatingWhatsApp() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setIsVisible(window.scrollY > 400);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <a
      onClick={() =>
        trackEvent("click_consultoria_floating_button", { source: "floating" })
      }
      href="https://wa.me/5581996051733?text=Olá%20Thiago,%20gostaria%20de%20saber%20mais%20sobre%20a%20consultoria."
      target="_blank"
      rel="noreferrer"
      aria-label="Fale com Thiago pelo WhatsApp"
      className="
        fixed
        bottom-6
        right-6
        z-50

        flex
        items-center
        gap-3
      "
    >
      {/* TOOLTIP */}

      <div
        className="
          hidden
          rounded-full
          bg-zinc-900
          px-4
          py-2
          text-sm
          text-white
          shadow-lg

          md:block
        "
      >
        Fale com Thiago
      </div>

      {/* BUTTON */}

      <span
        className="
          flex
          h-16
          w-16

          items-center
          justify-center

          rounded-full

          bg-[#25D366]

          shadow-lg

          transition-all
          duration-300

          hover:scale-110
        "
      >
        <FaWhatsapp
          className="
            h-8
            w-8
            text-white
          "
        />
      </span>
    </a>
  );
}
