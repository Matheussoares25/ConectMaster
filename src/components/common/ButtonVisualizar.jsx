import { forwardRef } from "react";

const ButtonVisualizar = forwardRef(
  ({ className, disabled, style, ...props }, ref) => {
    const base = "btn btn-visualizar";

    return (
      <button
        ref={ref}
        className={`${base} ${className || ""}`}
        disabled={disabled}
        style={{ marginRight: "8px", ...style }}
        {...props}
      >
        Visualizar
      </button>
    );
  }
);

ButtonVisualizar.displayName = "ButtonVisualizar";
export default ButtonVisualizar;
