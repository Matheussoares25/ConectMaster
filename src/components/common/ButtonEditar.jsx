import { forwardRef } from "react";

const ButtonEditar = forwardRef(({ className, disabled, ...props }, ref) => {
  const base = "btn btn-outline-secondary";

  return (
    <button
      ref={ref}
      className={`${base} ${className || ""}`}
      disabled={disabled}
      {...props}
    >
      Editar
    </button>
  );
});

ButtonEditar.displayName = "ButtonEditar";
export default ButtonEditar;
