import type { ButtonHTMLAttributes } from "react";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

/**
 * Accessible button. Defaults to type="button" so it never submits a form by
 * accident, and merges any caller-supplied className instead of replacing it.
 */
export const Button = ({ children, className, type = "button", ...props }: ButtonProps) => (
  <button {...props} type={type} className={className ? `btn ${className}` : "btn"}>
    {children}
  </button>
);
