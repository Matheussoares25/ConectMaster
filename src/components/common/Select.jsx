import { forwardRef } from "react";
const Select = forwardRef(
  ({ label, error, options, className, ...props }, ref) => {
    return (
      <div className={`mb-3 ${className || ""}`}>
        {" "}
        {label && <label className="form-label">{label}</label>}{" "}
        <select
          ref={ref}
          className={`form-select ${error ? "is-invalid" : ""} ${
            className || ""
          }`}
          {...props}
        >
          {" "}
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {" "}
              {opt.label}{" "}
            </option>
          ))}{" "}
        </select>{" "}
        {error && <div className="invalid-feedback">{error}</div>}{" "}
      </div>
    );
  }
);
Select.displayName = "Select";
export default Select;
