import { forwardRef } from "react";

const Button = forwardRef(
  ({ className, disabled, children, ...props }, ref) => {
    const base = "btn-enter";

    return (
      <button
        ref={ref}
        className={`${base} ${className || ""}`}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;
