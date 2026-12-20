import { cn } from "@/lib/utils/cn";

export type ButtonVariant = "primary" | "secondary";

export function buttonStyles(
  variant: ButtonVariant = "primary",
  className?: string,
) {
  return cn(
    "inline-flex items-center justify-center rounded-full px-8 py-4 font-semibold transition-all duration-300 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
    variant === "primary" && "bg-[#72F5C8] text-black",
    variant === "secondary" && "border border-white/10 bg-white/5 text-white",
    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#72F5C8]",
    className,
  );
}
