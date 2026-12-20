import { buttonStyles } from "./button-styles";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";

  isLoading?: boolean;
}

export function Button({
  variant = "primary",
  className,
  children,
  isLoading = false,
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonStyles(variant, className)}
      {...props}
      disabled={isLoading || props.disabled}
      aria-busy={isLoading || undefined}
    >
      {isLoading ? "Carregando..." : children}
    </button>
  );
}
