import { forwardRef } from "react";
const ButtonSidebar = forwardRef(
  (
    {
      variant = "primary",
      size = "sm",
      className,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const base =
      "rounded-lg font-medium transition-colors disabled:opacity-0.8 disabled:cursor-not-allowed";
    const sizes = {
      sm: "px-2 py-1 text-xs",
      md: "px-4 py-2 text-sm",
      lg: "px-6 py-3 text-base",
    };
    const variants = {
      primary: "btn btn-primary",
      secondary: "btn btn-secondary",
      ghost:
        "btn btn-light text-secondary border border-secondary hover:bg-light",
      danger: "btn btn-danger",
      success: "btn btn-success",
      warning: "btn btn-warning",
      info: "btn btn-info",
      outline: "btn btn-outline-secondary text-secondary",
    };
    return (
      <button
        ref={ref}
        className={`${base} ${variants[variant]} ${sizes[size]} ${
          className || ""
        }`}
        disabled={disabled}
        {...props}
      >
        {" "}
        {children}{" "}
      </button>
    );
  }
);
ButtonSidebar.displayName = "ButtonSidebar";
export default ButtonSidebar;
