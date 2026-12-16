import { forwardRef } from "react";

const ButtonDelete = forwardRef(
  ({ className, disabled, children, ...props }, ref) => {
    const base = "btn-delete";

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

ButtonDelete.displayName = "ButtonDelete";
export default ButtonDelete;
