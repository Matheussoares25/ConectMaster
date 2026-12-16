import { useState, useEffect } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import Button from "../common/Button";
import Input from "../common/Input";
import Table from "../common/Table";
import Badge from "../common/Badge";
import { toast } from "react-hot-toast";
const CrudList = ({
  resource,
  title,
  fields,
  createFields,
  idField = "id",
  softDelete = false,
  itemToDto = (item) => item,
  dtoToItem = (dto) => dto,
  api,
  permissions = {},
}) => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(
    createFields
      ? Object.fromEntries(
          createFields.map((f) => [f.name, f.defaultValue || ""])
        )
      : {}
  );
  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    loadItems();
  }, []);
  const loadItems = async () => {
    try {
      const res = await api.getAll();
      setItems(res.data || res);
    } catch (err) {
      setError(err.message || "Erro ao carregar dados");
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const dto = dtoToItem(form);
      if (editing && editingId) {
        await api.update(editingId, dto);
        setSuccess("Atualizado com sucesso!");
      } else {
        await api.create(dto);
        setSuccess("Criado com sucesso!");
      }
      setEditing(false);
      setEditingId(null);
      setForm(
        createFields
          ? Object.fromEntries(
              createFields.map((f) => [f.name, f.defaultValue || ""])
            )
          : {}
      );
      loadItems();
    } catch (err) {
      setError(err.message || "Erro ao salvar");
    } finally {
      setLoading(false);
    }
  };
  const handleDelete = async (id) => {
    if (!confirm("Tem certeza que deseja excluir?")) return;
    try {
      await api.delete(id);
      toast.success("Removido com sucesso!");
      loadItems();
    } catch (err) {
      setError(err.message || "Erro ao remover");
    }
  };
  const handleEdit = (item) => {
    setEditing(true);
    setEditingId(item[idField]);
    setForm(itemToDto(item));
  };
  const cancelEdit = () => {
    setEditing(false);
    setEditingId(null);
    setForm(
      createFields
        ? Object.fromEntries(
            createFields.map((f) => [f.name, f.defaultValue || ""])
          )
        : {}
    );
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
    <div className="space-y-6">
      {" "}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1rem",
        }}
      >
        {" "}
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>{" "}
        {editing ? (
          <Button onClick={cancelEdit}>Cancelar</Button>
        ) : (
          <Button
            onClick={() => {
              setEditing(true);
              setEditingId(null);
              setForm(
                createFields
                  ? Object.fromEntries(
                      createFields.map((f) => [f.name, f.defaultValue || ""])
                    )
                  : {}
              );
            }}
          >
            {" "}
            <Plus className="w-4 h-4 mr-2" /> Novo {title.toLowerCase()}{" "}
          </Button>
        )}{" "}
      </div>{" "}
      {error && (
        <div className="p-3 rounded-lg bg-red-100 border border-red-200 text-red-800 text-sm">
          {error}
        </div>
      )}{" "}
      {success && (
        <div className="p-3 rounded-lg bg-green-100 border border-green-200 text-green-800 text-sm">
          {success}
        </div>
      )}{" "}
      {editing && createFields && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          {" "}
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            {editing ? "Editar" : "Criar"} {title}
          </h3>{" "}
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
            <Button type="submit" disabled={loading} className="w-full">
              {" "}
              {loading ? "Salvando..." : editing ? "Atualizar" : "Criar"}{" "}
            </Button>{" "}
          </form>{" "}
        </div>
      )}{" "}
      {!editing && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {" "}
          <div className="p-4 border-b border-gray-200">
            {" "}
            <Input placeholder="Pesquisar..." />{" "}
          </div>{" "}
          <Table
            columns={fields}
            data={items.map((item) => ({
              ...item,
              status: fields.find((f) => f.name === "ativo")
                ? item.ativo
                  ? "Ativo"
                  : "Inativo"
                : undefined,
            }))}
            rowKey={idField}
            renderRowActions={(item) => (
              <div className="flex gap-2">
                {" "}
                <Button onClick={() => handleEdit(item)}>
                  {" "}
                  <Edit className="w-3 h-3" />{" "}
                </Button>{" "}
                <Button onClick={() => handleDelete(item[idField])}>
                  {" "}
                  <Trash2 className="w-3 h-3" />{" "}
                </Button>{" "}
              </div>
            )}
          />{" "}
        </div>
      )}{" "}
    </div>
  );
};
export default CrudList;
