import { forwardRef } from "react";
const Input = forwardRef(({ label, error, className, ...props }, ref) => {
  return (
    <div className={`mb-3 ${className || ""}`}>
      {" "}
      {label && <label className="form-label">{label}</label>}{" "}
      <input
        ref={ref}
        className={`form-control ${error ? "is-invalid" : ""} ${
          className || ""
        }`}
        {...props}
      />{" "}
      {error && <div className="invalid-feedback">{error}</div>}{" "}
    </div>
  );
});
Input.displayName = "Input";
export default Input;
