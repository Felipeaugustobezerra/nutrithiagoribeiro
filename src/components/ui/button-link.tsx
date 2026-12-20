"use client";

import type { AnchorHTMLAttributes } from "react";
import { trackEvent, type AnalyticsEvent } from "@/lib/analytics";
import { buttonStyles, type ButtonVariant } from "./button-styles";

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
  event?: AnalyticsEvent;
  eventSource?: string;
}

export function ButtonLink({
  variant = "primary",
  className,
  target,
  rel,
  event,
  eventSource,
  onClick,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <a
      {...props}
      target={target}
      rel={
        target === "_blank" ? `${rel ?? ""} noopener noreferrer`.trim() : rel
      }
      className={buttonStyles(variant, className)}
      onClick={(click) => {
        onClick?.(click);
        if (event && !click.defaultPrevented)
          trackEvent(event, { source: eventSource });
      }}
    >
      {children}
    </a>
  );
}
