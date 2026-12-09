import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[var(--accent-primary)] text-[var(--on-accent-primary)] hover:bg-[var(--accent-primary-hover)] border border-transparent",
      secondary:
        "bg-[var(--bg-inset)] text-[var(--ink-primary)] hover:bg-[var(--bg-inset-hover)] border border-[var(--border-hairline)]",
      outline:
        "bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] border border-[var(--border-strong)]",
      ghost:
        "bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-inset)] hover:text-[var(--ink-primary)] border border-transparent",
      danger:
        "bg-[var(--status-flagged)] text-white hover:bg-[var(--status-flagged-hover)] border border-transparent",
    };

    const sizeStyles: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "min-h-11 px-3.5 py-2 text-xs font-medium rounded-md",
      md: "min-h-11 px-5 py-2 text-sm font-medium rounded-md",
      lg: "min-h-12 px-6 py-2.5 text-sm font-semibold rounded-md",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "pressable inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
