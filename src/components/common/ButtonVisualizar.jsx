import { forwardRef } from "react";

const ButtonVisualizar = forwardRef(
  ({ className, disabled, ...props }, ref) => {
    const base = "btn btn-visualizar";

    return (
      <button
        ref={ref}
        className={`${base} ${className || ""}`}
        disabled={disabled}
        {...props}
      >
        Visualizar
      </button>
    );
  }
);

ButtonVisualizar.displayName = "ButtonVisualizar";
export default ButtonVisualizar;
