import { forwardRef } from "react";

const ButtonEditar = forwardRef(
  ({ className, disabled, style, ...props }, ref) => {
    const base = "btn btn-editar";

    return (
      <button
        ref={ref}
        className={`${base} ${className || ""}`}
        disabled={disabled}
        style={{ marginRight: "8px", ...style }}
        {...props}
      >
        Editar
      </button>
    );
  }
);

ButtonEditar.displayName = "ButtonEditar";
export default ButtonEditar;
