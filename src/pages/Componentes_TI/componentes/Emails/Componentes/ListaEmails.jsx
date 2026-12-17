import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Swal from "sweetalert2";
import Api, { swalBase } from "../../../../../Services/EndPoint";
import Button from "../../../../../components/common/Button";
import ButtonDelete from "../../../../../components/common/ButtonDelete";
import "../Emails.css";

const formularioInicial = { email: "", responsavel: "", departamentoid: "" };

export default function ListaEmails() {
  const [registros, setRegistros] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [filtro, setFiltro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [excluindoId, setExcluindoId] = useState(null);
  const [selecionados, setSelecionados] = useState(() => new Set());
  const [excluindoSelecionados, setExcluindoSelecionados] = useState(false);
  const selecionarTodosRef = useRef(null);

  const carregarDados = useCallback(async (notificarErro = true) => {
    setCarregando(true);
    try {
      const [respostaEmails, respostaDepartamentos] = await Promise.all([
        Api.CallEndpoint("Emails", "GET"),
        Api.CallEndpoint("Departamentos", "GET"),
      ]);
      const listaEmails = respostaEmails?.emails || respostaEmails;
      const listaDepartamentos =
        respostaDepartamentos?.departamentos || respostaDepartamentos;
      if (!Array.isArray(listaEmails) || !Array.isArray(listaDepartamentos)) {
        throw new Error(
          "A resposta da API não contém listas válidas de e-mails e departamentos."
        );
      }
      setRegistros(listaEmails);
      setSelecionados(
        (atuais) =>
          new Set(
            [...atuais].filter((id) =>
              listaEmails.some((registro) => registro.id === id)
            )
          )
      );
      setDepartamentos(listaDepartamentos);
      return null;
    } catch (error) {
      if (notificarErro) {
        Swal.fire({
          ...swalBase,
          icon: "error",
          title: "Erro ao carregar",
          text:
            error.message ||
            "Não foi possível carregar os e-mails e departamentos.",
        });
      }
      return error;
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const registrosFiltrados = useMemo(() => {
    const termo = filtro.trim().toLocaleLowerCase("pt-BR");
    if (!termo) return registros;
    return registros.filter((registro) =>
      [registro.email, registro.responsavel, registro.departamento?.nome].some(
        (valor) => valor?.toLocaleLowerCase("pt-BR").includes(termo)
      )
    );
  }, [filtro, registros]);
  const todosFiltradosSelecionados =
    registrosFiltrados.length > 0 &&
    registrosFiltrados.every((registro) => selecionados.has(registro.id));
  const algumFiltradoSelecionado = registrosFiltrados.some((registro) =>
    selecionados.has(registro.id)
  );
  const bloqueado = salvando || excluindoId !== null || excluindoSelecionados;

  useEffect(() => {
    if (selecionarTodosRef.current) {
      selecionarTodosRef.current.indeterminate =
        algumFiltradoSelecionado && !todosFiltradosSelecionados;
    }
  }, [algumFiltradoSelecionado, todosFiltradosSelecionados]);

  const alternarSelecao = (id) => {
    setSelecionados((atuais) => {
      const atualizados = new Set(atuais);
      if (atualizados.has(id)) atualizados.delete(id);
      else atualizados.add(id);
      return atualizados;
    });
  };

  const alternarSelecaoTodos = () => {
    setSelecionados((atuais) => {
      const atualizados = new Set(atuais);
      if (todosFiltradosSelecionados) {
        registrosFiltrados.forEach((registro) =>
          atualizados.delete(registro.id)
        );
      } else {
        registrosFiltrados.forEach((registro) => atualizados.add(registro.id));
      }
      return atualizados;
    });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormulario((atual) => ({ ...atual, [name]: value }));
  };

  const iniciarEdicao = (registro) => {
    setFormulario({
      email: registro.email || "",
      responsavel: registro.responsavel || "",
      departamentoid: String(
        registro.departamentoid ?? registro.departamento?.id ?? ""
      ),
    });
    setEditandoId(registro.id);
  };

  const cancelarEdicao = () => {
    setEditandoId(null);
    setFormulario(formularioInicial);
  };

  const salvarEdicao = async (event) => {
    event.preventDefault();
    const dados = {
      email: formulario.email.trim(),
      responsavel: formulario.responsavel.trim(),
      departamentoid: Number(formulario.departamentoid),
    };
    if (!dados.email || !dados.responsavel || !dados.departamentoid) {
      Swal.fire({
        ...swalBase,
        icon: "warning",
        title: "Campos obrigatórios",
        text: "Informe o e-mail, o responsável e o departamento.",
      });
      return;
    }

    setSalvando(true);
    try {
      await Api.CallEndpoint("Emails", "PUT", dados, editandoId);
      cancelarEdicao();
      await carregarDados();
      Swal.fire({
        ...swalBase,
        icon: "success",
        title: "Cadastro atualizado",
        timer: 1600,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        ...swalBase,
        icon: "error",
        title: "Erro ao atualizar",
        text: error.message || "Não foi possível atualizar o cadastro.",
      });
    } finally {
      setSalvando(false);
    }
  };

  const excluirSelecionados = async () => {
    const registrosSelecionados = registros.filter((registro) =>
      selecionados.has(registro.id)
    );
    if (!registrosSelecionados.length) return;

    const confirmacao = await Swal.fire({
      ...swalBase,
      icon: "warning",
      title: `Excluir ${registrosSelecionados.length} cadastros?`,
      text: "Os e-mails selecionados serão removidos permanentemente.",
      showCancelButton: true,
      confirmButtonText: "Sim, excluir todos",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc3545",
    });
    if (!confirmacao.isConfirmed) return;

    setExcluindoSelecionados(true);
    const falhas = [];
    const excluidos = new Set();
    try {
      for (const registro of registrosSelecionados) {
        try {
          await Api.CallEndpoint("Emails", "DELETE", null, registro.id);
          excluidos.add(registro.id);
          if (editandoId === registro.id) cancelarEdicao();
        } catch (error) {
          falhas.push({
            email: registro.email,
            mensagem: error.message || "Erro desconhecido.",
          });
        }
      }

      setRegistros((atuais) =>
        atuais.filter((registro) => !excluidos.has(registro.id))
      );
      setSelecionados(
        (atuais) => new Set([...atuais].filter((id) => !excluidos.has(id)))
      );
      const erroAtualizacao = await carregarDados(false);
      if (erroAtualizacao) {
        const mensagemFalhas = falhas
          .map(({ email, mensagem }) => `${email}: ${mensagem}`)
          .join("\n");
        await Swal.fire({
          ...swalBase,
          icon: "warning",
          title: "Lista não atualizada",
          text: `${
            excluidos.size
          } e-mails excluídos. Não foi possível atualizar a lista: ${
            erroAtualizacao.message || "erro desconhecido"
          }.${falhas.length ? ` Falhas de exclusão: ${mensagemFalhas}` : ""}`,
        });
        return;
      }

      if (falhas.length) {
        const mensagemFalhas = falhas
          .map(({ email, mensagem }) => `${email}: ${mensagem}`)
          .join("\n");
        await Swal.fire({
          ...swalBase,
          icon:
            falhas.length === registrosSelecionados.length
              ? "error"
              : "warning",
          title:
            falhas.length === registrosSelecionados.length
              ? "Nenhum cadastro foi excluído"
              : "Exclusão parcial",
          text: `${registrosSelecionados.length - falhas.length} de ${
            registrosSelecionados.length
          } excluídos. Falhas: ${mensagemFalhas}`,
        });
      } else {
        await Swal.fire({
          ...swalBase,
          icon: "success",
          title: "Cadastros excluídos",
          text: `${registrosSelecionados.length} e-mails removidos.`,
          timer: 1800,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      Swal.fire({
        ...swalBase,
        icon: "error",
        title: "Erro ao atualizar a lista",
        text:
          error.message ||
          "Não foi possível atualizar os e-mails após a exclusão.",
      });
    } finally {
      setExcluindoSelecionados(false);
    }
  };

  const excluirRegistro = async (registro) => {
    const confirmacao = await Swal.fire({
      ...swalBase,
      icon: "warning",
      title: "Excluir cadastro?",
      text: `O e-mail ${registro.email} será removido permanentemente.`,
      showCancelButton: true,
      confirmButtonText: "Sim, excluir",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc3545",
    });
    if (!confirmacao.isConfirmed) return;

    setExcluindoId(registro.id);
    try {
      await Api.CallEndpoint("Emails", "DELETE", null, registro.id);
      if (editandoId === registro.id) cancelarEdicao();
      await carregarDados();
      Swal.fire({
        ...swalBase,
        icon: "success",
        title: "Cadastro excluído",
        timer: 1600,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        ...swalBase,
        icon: "error",
        title: "Erro ao excluir",
        text: error.message || "Não foi possível excluir o cadastro.",
      });
    } finally {
      setExcluindoId(null);
    }
  };

  return (
    <section className="dp-moveis-page emails-page">
      <header className="dp-moveis-heading">
        <div>
          <span className="dp-moveis-eyebrow">Tecnologia da Informação</span>
          <h1>Gerenciar e-mails</h1>
          <p>Consulte endereços de e-mail, responsáveis e departamentos.</p>
        </div>
        <div className="dp-moveis-total" aria-live="polite">
          <strong>{registros.length}</strong>
          <span>{registros.length === 1 ? "cadastro" : "cadastros"}</span>
        </div>
      </header>

      <section className="dp-moveis-card" aria-labelledby="emails-list-title">
        <div className="dp-moveis-list-heading">
          <div>
            <h2 id="emails-list-title">E-mails cadastrados</h2>
            <p>Consulte, edite ou remova os cadastros existentes.</p>
          </div>
          <div className="emails-list-tools">
            {selecionados.size > 0 && (
              <ButtonDelete
                disabled={bloqueado}
                onClick={excluirSelecionados}
                type="button"
              >
                {excluindoSelecionados
                  ? "Excluindo..."
                  : `Excluir selecionados (${selecionados.size})`}
              </ButtonDelete>
            )}
            <label className="dp-moveis-search">
              <span className="visually-hidden">Buscar e-mails</span>
              <input
                onChange={(event) => setFiltro(event.target.value)}
                placeholder="Buscar por e-mail, responsável ou departamento"
                type="search"
                value={filtro}
              />
            </label>
          </div>
        </div>

        {editandoId !== null && (
          <form className="dp-moveis-edit-form" onSubmit={salvarEdicao}>
            <h3>Editar cadastro</h3>
            <div className="dp-moveis-form-grid emails-form-grid">
              <label className="dp-moveis-field">
                <span>Endereço de e-mail</span>
                <input
                  autoComplete="email"
                  maxLength={254}
                  name="email"
                  onChange={handleChange}
                  required
                  type="email"
                  value={formulario.email}
                />
              </label>
              <label className="dp-moveis-field">
                <span>Responsável</span>
                <input
                  autoComplete="name"
                  maxLength={150}
                  name="responsavel"
                  onChange={handleChange}
                  required
                  value={formulario.responsavel}
                />
              </label>
              <label className="dp-moveis-field">
                <span>Departamento</span>
                <select
                  className="emails-select"
                  name="departamentoid"
                  onChange={handleChange}
                  required
                  value={formulario.departamentoid}
                >
                  <option value="">Selecione um departamento</option>
                  {departamentos.map((departamento) => (
                    <option key={departamento.id} value={departamento.id}>
                      {departamento.nome}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="dp-moveis-edit-actions">
              <Button
                className="dp-moveis-button"
                disabled={bloqueado}
                type="submit"
              >
                {salvando ? "Salvando..." : "Salvar alterações"}
              </Button>
              <Button
                className="dp-moveis-cancel-button"
                disabled={bloqueado}
                onClick={cancelarEdicao}
                type="button"
              >
                Cancelar
              </Button>
            </div>
          </form>
        )}

        {carregando ? (
          <p className="dp-moveis-message" role="status">
            Carregando cadastros...
          </p>
        ) : registrosFiltrados.length === 0 ? (
          <p className="dp-moveis-message">
            {filtro
              ? "Nenhum cadastro corresponde à busca."
              : "Ainda não há e-mails cadastrados."}
          </p>
        ) : (
          <div className="table-responsive dp-moveis-table-wrap">
            <table className="table align-middle dp-moveis-table emails-table">
              <thead>
                <tr>
                  <th scope="col" className="emails-selection-column">
                    <input
                      ref={selecionarTodosRef}
                      aria-label="Selecionar todos os e-mails exibidos"
                      checked={todosFiltradosSelecionados}
                      disabled={bloqueado}
                      onChange={alternarSelecaoTodos}
                      type="checkbox"
                    />
                  </th>
                  <th scope="col">E-mail</th>
                  <th scope="col">Responsável</th>
                  <th scope="col">Departamento</th>
                  <th scope="col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {registrosFiltrados.map((registro) => (
                  <tr key={registro.id}>
                    <td className="emails-selection-column">
                      <input
                        aria-label={`Selecionar ${registro.email}`}
                        checked={selecionados.has(registro.id)}
                        disabled={bloqueado}
                        onChange={() => alternarSelecao(registro.id)}
                        type="checkbox"
                      />
                    </td>
                    <td>
                      <a
                        className="emails-mail-link"
                        href={`mailto:${registro.email}`}
                      >
                        {registro.email || "—"}
                      </a>
                    </td>
                    <td>{registro.responsavel || "—"}</td>
                    <td>{registro.departamento?.nome || "—"}</td>
                    <td>
                      <div className="dp-moveis-row-actions">
                        <Button
                          className="btn-edit"
                          disabled={bloqueado}
                          onClick={() => iniciarEdicao(registro)}
                          type="button"
                        >
                          Editar
                        </Button>
                        <ButtonDelete
                          disabled={bloqueado}
                          onClick={() => excluirRegistro(registro)}
                          type="button"
                        >
                          {excluindoId === registro.id
                            ? "Excluindo..."
                            : "Excluir"}
                        </ButtonDelete>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
