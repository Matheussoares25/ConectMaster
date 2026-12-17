import { forwardRef } from "react";

const ButtonDelete = forwardRef(
  ({ className, disabled, ...props }, ref) => {
    const base = "btn-delete";

    return (
      <button
        ref={ref}
        className={`${base} ${className || ""}`}
        disabled={disabled}
        {...props}
      >
        Deletar
      </button>
    );
  }
);

ButtonDelete.displayName = "ButtonDelete";
export default ButtonDelete;
