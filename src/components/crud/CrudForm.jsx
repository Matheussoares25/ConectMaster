import { useState } from "react";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { Select } from "../common/Select";
const CrudForm = ({
  title,
  fields,
  createFields,
  initialValues = {},
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [form, setForm] = useState(
    createFields
      ? Object.fromEntries(
          createFields.map((f) => [f.name, f.defaultValue || ""])
        )
      : initialValues
  );
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };
  const renderField = (field, value) => {
    if (field.type === "boolean")
      return (
        <input
          type="checkbox"
          checked={value === true || value === "true"}
          onChange={(e) => setForm({ ...form, [field.name]: e.target.checked })}
        />
      );
    if (field.type === "select")
      return (
        <select
          value={value || ""}
          onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
          required
        >
          <option value="">{field.placeholder || "Selecione"}</option>
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    return (
      <input
        type={field.type || "text"}
        value={value || ""}
        onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
        required
      />
    );
  };
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      {" "}
      <h3 className="text-lg font-bold text-gray-800 mb-4">{title}</h3>{" "}
      <form onSubmit={handleSubmit}>
        {" "}
        {createFields.map((field) => (
          <div key={field.name} className="mb-4">
            {" "}
            <label className="block text-xs font-medium text-gray-600 mb-1">
              {field.label}
            </label>{" "}
            {renderField(field, form[field.name])}{" "}
          </div>
        ))}{" "}
        <div className="flex gap-3">
          {" "}
          <Button type="submit" disabled={loading}>
            {" "}
            {loading ? "Salvando..." : "Salvar"}{" "}
          </Button>{" "}
          <Button onClick={onCancel}>Cancelar</Button>{" "}
        </div>{" "}
      </form>{" "}
    </div>
  );
};
export default CrudForm;
