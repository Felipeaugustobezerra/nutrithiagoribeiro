"use client";

import { useEffect, useState } from "react";

const sections = [
  "about",
  "results",
  "method",
  "testimonials",
  "faq",
  "contact",
];

export function useActiveSection() {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    const visibleSections = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleSections.add(entry.target.id);
          else visibleSections.delete(entry.target.id);
        });
        setActiveSection(
          sections.find((id) => visibleSections.has(id)) ?? null,
        );
      },
      {
        rootMargin: "-20% 0px -60% 0px",
      },
    );

    sections.forEach((sectionId) => {
      const section = document.getElementById(sectionId);

      if (section) {
        observer.observe(section);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return activeSection;
}
