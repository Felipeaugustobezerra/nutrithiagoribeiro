"use client";

import Link from "next/link";

import { useEffect, useRef, useState } from "react";

import { Menu, X } from "lucide-react";

import { trackEvent } from "@/lib/analytics";

import { focusSection } from "@/lib/utils/focus-section";

import { navigationItems } from "./navigation-items";

export function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }
    function handleOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }
    const desktop = window.matchMedia("(min-width: 1280px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setIsOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    document.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handleOutside);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("pointerdown", handleOutside);
    };
  }, [isOpen]);

  function toggleMenu() {
    triggerRef.current?.focus();
    setIsOpen((prev) => !prev);
  }

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <div
      ref={rootRef}
      className="xl:hidden"
      onBlur={(event) => {
        // Safari may clear focus on pointer down without focusing the clicked link.
        // Keep it mounted until click runs; outside pointers are handled by the effect.
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          closeMenu();
        }
      }}
    >
      <button
        onClick={toggleMenu}
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
        aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
        className="
          relative
          z-[70]
          inline-flex h-11 w-11 items-center justify-center
          text-white
        "
      >
        {isOpen ? <X /> : <Menu />}
      </button>

      {isOpen && (
        <div
          aria-hidden="true"
          onClick={closeMenu}
          className="fixed inset-0 z-[55] bg-black/60 backdrop-blur-sm"
        />
      )}
      <nav
        hidden={!isOpen}
        id="mobile-navigation"
        aria-label="Navegação mobile"
        className="
              fixed
              left-0
              right-0
              top-20

              z-60
              items-center
              text-center
              flex
              flex-col
              gap-6

              border-b
              border-white/10

              bg-black

              p-6
              
  
            "
      >
        {navigationItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => {
              focusSection(item.href.slice(1));
              closeMenu();
            }}
            className="
                    text-lg
                    text-white
                    transition-colors
                    
                    hover:text-[#72F5C8]
                  "
          >
            {item.label}
          </Link>
        ))}

        <a
          href="https://wa.me/5581996051733?text=Olá%20Thiago,%20gostaria%20de%20saber%20mais%20sobre%20a%20consultoria."
          target="_blank"
          rel="noreferrer"
          onClick={() => {
            trackEvent("click_consultoria", { source: "mobile_menu" });
            closeMenu();
          }}
          className="
                mt-4

                rounded-full

                bg-[#72F5C8]

                px-6
                py-4

                text-center
                font-semibold
                text-black
              "
        >
          Consultoria
        </a>
      </nav>
    </div>
  );
}
