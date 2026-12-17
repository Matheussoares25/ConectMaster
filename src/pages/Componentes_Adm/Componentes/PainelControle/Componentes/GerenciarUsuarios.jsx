// src/pages/Componentes_Adm/Componentes/PainelControle\Componentes\GerenciarUsuarios.jsx
import React, { useEffect, useState } from "react";
import "../../../../Componentes_Adm/css/GerenciarUsuarios.css";
import Api from "../../../../../Services/EndPoint";
import Swal from "sweetalert2";
import swalBase from "../../../../../components/common/SwalBase";
import Button from "../../../../../components/common/Button";
import ButtonDelete from "../../../../../components/common/ButtonDelete";
import ButtonVisualizar from "../../../../../components/common/ButtonVisualizar";
import ButtonEditar from "../../../../../components/common/ButtonEditar";
import { extrairViews } from "../../../../../Services/viewsHelper";

const escapeHtml = (texto = "") =>
  String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const formInicial = {
  nome: "",
  email: "",
  senha: "",
  ramal: "",
  telefone: "",
  departamentoId: "",
  perfilId: "",
};

export default function GerenciarUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [perfis, setPerfis] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [filtroTexto, setFiltroTexto] = useState("");
  const [filtroPerfil, setFiltroPerfil] = useState("");
  const [usuarioAberto, setUsuarioAberto] = useState(null);
  const [viewsDisponiveis, setViewsDisponiveis] = useState([]);
  const [viewsSelecionadas, setViewsSelecionadas] = useState([]);
  const [carregandoViews, setCarregandoViews] = useState(false);
  const [salvandoViews, setSalvandoViews] = useState(false);
  const [form, setForm] = useState(formInicial);

  useEffect(() => {
    carregarDados();
  }, []);

  // ===== CARREGAR DADOS =====
  const carregarDados = async () => {
    setCarregando(true);
    try {
      const [dataPerfis, dataUsuarios, dataViews, dataDepartamentos] =
        await Promise.all([
          Api.CallEndpoint("perfis", "GET"),
          Api.CallEndpoint("usuarios", "GET"),
          Api.CallEndpoint("UsuarioView", "GET"),
          Api.CallEndpoint("departamentos", "GET"),
        ]);

      const listaUsuarios = Array.isArray(dataUsuarios)
        ? dataUsuarios
        : dataUsuarios?.usuarios || [];

      const listaViews = Array.isArray(dataViews) ? dataViews : [];

      // agrupa as views de cada usuário
      const viewsPorUsuario = listaViews.reduce((acc, uv) => {
        (acc[uv.usuarioId] ||= []).push({
          id: uv.id,
          viewId: uv.viewId,
          name: uv.viewNome,
          grupo: uv.grupoNome,
        });
        return acc;
      }, {});

      setUsuarios(
        listaUsuarios.map((u) => ({
          ...u,
          views: viewsPorUsuario[u.id] || [],
        }))
      );
      setPerfis(dataPerfis?.perfis || dataPerfis || []);
      setDepartamentos(
        dataDepartamentos?.departamentos || dataDepartamentos || []
      );
    } catch (error) {
      Swal.fire({
        ...swalBase,
        icon: "error",
        title: "Erro",
        text: error.message || "Não foi possível carregar os dados.",
      });
    } finally {
      setCarregando(false);
    }
  };

  // ===== FORM DE NOVO USUÁRIO =====
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.nome || !form.email || !form.senha || !form.perfilId) {
      Swal.fire({
        ...swalBase,
        icon: "warning",
        title: "Campos obrigatórios",
        text: "Preencha nome, e-mail, senha e perfil antes de continuar.",
      });
      return;
    }

    setSalvando(true);
    try {
      await Api.CallEndpoint("usuarios", "POST", {
        ...form,
        perfilId: Number(form.perfilId),
        departamentoId: form.departamentoId
          ? Number(form.departamentoId)
          : null,
      });

      Swal.fire({
        ...swalBase,
        icon: "success",
        title: "Usuário cadastrado!",
        timer: 1800,
        showConfirmButton: false,
      });

      setForm(formInicial);
      carregarDados();
    } catch (error) {
      Swal.fire({
        ...swalBase,
        icon: "error",
        title: "Erro",
        text: error.message || "Não foi possível cadastrar o usuário.",
      });
    } finally {
      setSalvando(false);
    }
  };

  // ===== EDITAR USUÁRIO =====
  const handleEditar = async (usuario) => {
    const opcoesPerfis = perfis
      .map(
        (p) =>
          `<option value="${p.id}" ${
            p.id === usuario.perfilId ? "selected" : ""
          }>${escapeHtml(p.name)}</option>`
      )
      .join("");

    const opcoesDepartamentos = departamentos
      .map(
        (d) =>
          `<option value="${d.id}" ${
            d.id === usuario.departamentoId ? "selected" : ""
          }>${escapeHtml(d.nome)}</option>`
      )
      .join("");

    const { value: formValues } = await Swal.fire({
      ...swalBase,
      title: "Editar usuário",
      showCancelButton: true,
      confirmButtonText: "Salvar alterações",
      cancelButtonText: "Cancelar",
      focusConfirm: false,
      html: {
        __html: `
          <div class="swal-form">
            <label class="swal-label">Nome</label>
            <input id="swal-nome" class="swal2-input swal-input"
              value="${escapeHtml(usuario.nome)}" placeholder="Nome completo">

            <label class="swal-label">E-mail</label>
            <input id="swal-email" class="swal2-input swal-input"
              value="${escapeHtml(usuario.email)}" placeholder="E-mail">

            <label class="swal-label">Nova senha (deixe em branco para manter)</label>
            <input id="swal-senha" type="password" class="swal2-input swal-input"
              placeholder="Nova senha">

            <label class="swal-label">Ramal</label>
            <input id="swal-ramal" class="swal2-input swal-input"
              value="${escapeHtml(usuario.ramal)}" placeholder="Ramal">

            <label class="swal-label">Telefone</label>
            <input id="swal-telefone" class="swal2-input swal-input"
              value="${escapeHtml(usuario.telefone)}" placeholder="Telefone">

            <label class="swal-label">Departamento</label>
            <select id="swal-departamento" class="form-select">
              <option value="">Nenhum</option>
              ${opcoesDepartamentos}
            </select>

            <label class="swal-label">Permissão</label>
            <select id="swal-perfil" class="form-select">
              ${opcoesPerfis}
            </select>
          </div>
        `,
      },
      preConfirm: () => {
        const nome = document.getElementById("swal-nome").value.trim();
        const email = document.getElementById("swal-email").value.trim();
        const senha = document.getElementById("swal-senha").value;
        const ramal = document.getElementById("swal-ramal").value.trim();
        const telefone = document.getElementById("swal-telefone").value.trim();
        const departamentoId =
          document.getElementById("swal-departamento").value;
        const perfilId = document.getElementById("swal-perfil").value;

        if (!nome || !email || !perfilId) {
          Swal.showValidationMessage(
            "Nome, e-mail e permissão são obrigatórios."
          );
          return false;
        }

        return {
          nome,
          email,
          senha: senha || undefined,
          ramal: ramal || null,
          telefone: telefone || null,
          departamentoId: departamentoId ? Number(departamentoId) : null,
          perfilId: Number(perfilId),
        };
      },
    });

    if (!formValues) return;

    try {
      await Api.CallEndpoint("usuarios", "PUT", formValues, usuario.id);

      Swal.fire({
        ...swalBase,
        icon: "success",
        title: "Usuário atualizado!",
        timer: 1500,
        showConfirmButton: false,
      });

      carregarDados();
    } catch (error) {
      Swal.fire({
        ...swalBase,
        icon: "error",
        title: "Erro",
        text: error.message || "Não foi possível atualizar o usuário.",
      });
    }
  };

  // ===== EXCLUIR USUÁRIO =====
  const handleExcluir = async (usuario) => {
    const confirmacao = await Swal.fire({
      ...swalBase,
      icon: "warning",
      title: "Excluir usuário?",
      text: `Tem certeza que deseja excluir "${usuario.nome}"? Essa ação não pode ser desfeita.`,
      showCancelButton: true,
      confirmButtonText: "Sim, excluir",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#ef5da8",
    });

    if (!confirmacao.isConfirmed) return;

    try {
      await Api.CallEndpoint("usuarios", "DELETE", null, usuario.id);

      Swal.fire({
        ...swalBase,
        icon: "success",
        title: "Usuário excluído!",
        timer: 1500,
        showConfirmButton: false,
      });

      setUsuarios((prev) => prev.filter((u) => u.id !== usuario.id));
    } catch (error) {
      Swal.fire({
        ...swalBase,
        icon: "error",
        title: "Erro",
        text: error.message || "Não foi possível excluir o usuário.",
      });
    }
  };

  // ===== PÁGINAS VISÍVEIS DO USUÁRIO =====
  const toggleViews = async (usuario) => {
    if (usuarioAberto === usuario.id) {
      setUsuarioAberto(null);
      return;
    }

    setCarregandoViews(true);
    try {
      const dataViews = await Api.CallEndpoint("UsuarioView", "GET");
      if (!Array.isArray(dataViews)) {
        throw new Error("Não foi possível carregar a lista de páginas.");
      }

      setViewsDisponiveis(dataViews);
      setViewsSelecionadas(usuario.views.map((view) => Number(view.viewId)));
      setUsuarioAberto(usuario.id);
    } catch (error) {
      Swal.fire({
        ...swalBase,
        icon: "error",
        title: "Erro ao carregar páginas",
        text: error.message,
      });
    } finally {
      setCarregandoViews(false);
    }
  };

  const alternarViewSelecionada = (viewId) => {
    setViewsSelecionadas((atuais) =>
      atuais.includes(viewId)
        ? atuais.filter((id) => id !== viewId)
        : [...atuais, viewId]
    );
  };

  const salvarViews = async () => {
    const usuario = usuarios.find((item) => item.id === usuarioAberto);
    if (!usuario) return;

    const idsAtuais = new Set(
      usuario.views.map((view) => Number(view.viewId))
    );
    const idsSelecionados = new Set(viewsSelecionadas.map(Number));
    const paraRemover = usuario.views.filter(
      (view) => !idsSelecionados.has(Number(view.viewId))
    );
    const paraAdicionar = viewsDisponiveis.filter(
      (view) =>
        idsSelecionados.has(Number(view.id)) &&
        !idsAtuais.has(Number(view.id))
    );

    setSalvandoViews(true);
    try {
      for (const view of paraRemover) {
        await Api.CallEndpoint("usuarioview", "DELETE", null, view.id);
      }
      for (const view of paraAdicionar) {
        await Api.CallEndpoint("usuarioview", "POST", {
          usuarioId: usuario.id,
          viewId: Number(view.id),
        });
      }

      await carregarDados();
      setUsuarioAberto(null);
      Swal.fire({
        ...swalBase,
        icon: "success",
        title: "Páginas atualizadas!",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      await carregarDados();
      setUsuarioAberto(null);
      Swal.fire({
        ...swalBase,
        icon: "error",
        title: "Erro ao salvar páginas",
        text: `${error.message} As alterações concluídas foram mantidas; confira as permissões e tente novamente.`,
      });
    } finally {
      setSalvandoViews(false);
    }
  };

  // ===== FILTRO =====
  const usuariosFiltrados = usuarios.filter((usuario) => {
    const busca = filtroTexto.toLowerCase();
    const bateTexto =
      !filtroTexto ||
      usuario.nome?.toLowerCase().includes(busca) ||
      usuario.email?.toLowerCase().includes(busca) ||
      usuario.departamentoNome?.toLowerCase().includes(busca);

    const batePerfil = !filtroPerfil || usuario.perfil?.name === filtroPerfil;

    return bateTexto && batePerfil;
  });

  // ===== GRUPAR VIEWS DISPONÍVEIS POR GRUPO =====
  const viewsDisponiveisAgrupadas = viewsDisponiveis.reduce((acc, view) => {
    const grupo = view.grupoNome || "Sem grupo";
    if (!acc[grupo]) {
      acc[grupo] = [];
    }
    acc[grupo].push(view);
    return acc;
  }, {});

  const gruposOrdenados = Object.keys(viewsDisponiveisAgrupadas).sort();

  return (
    <div className="gerenciar-usuarios">
      <h2 className="h4 fw-bold mb-1 gu-text-primary">Gerenciar Usuários</h2>
      <p className="gu-text-muted mb-4">
        Cadastre, edite ou remova usuários do sistema.
      </p>

      {/* ===== FORMULÁRIO ===== */}
      <form className="gu-card p-4 mb-4" onSubmit={handleSubmit}>
        <h3 className="h6 fw-semibold mb-3 gu-text-primary">Novo usuário</h3>

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label gu-label">Nome</label>
            <input
              type="text"
              name="nome"
              className="form-control gu-input"
              placeholder="Nome completo"
              value={form.nome}
              onChange={handleChange}
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label gu-label">E-mail</label>
            <input
              type="email"
              name="email"
              className="form-control gu-input"
              placeholder="email@empresa.com"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label gu-label">Senha</label>
            <input
              type="password"
              name="senha"
              className="form-control gu-input"
              placeholder="••••••••"
              value={form.senha}
              onChange={handleChange}
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label gu-label">Permissão</label>
            <select
              name="perfilId"
              className="form-select gu-input"
              value={form.perfilId}
              onChange={handleChange}
            >
              <option value="">Selecione um perfil</option>
              {perfis.map((perfil) => (
                <option key={perfil.id} value={perfil.id}>
                  {perfil.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label gu-label">Ramal</label>
            <input
              type="text"
              name="ramal"
              className="form-control gu-input"
              placeholder="Ex: 1234"
              value={form.ramal}
              onChange={handleChange}
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label gu-label">Telefone</label>
            <input
              type="text"
              name="telefone"
              className="form-control gu-input"
              placeholder="(00) 00000-0000"
              value={form.telefone}
              onChange={handleChange}
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label gu-label">Departamento</label>
            <select
              name="departamentoId"
              className="form-select gu-input"
              value={form.departamentoId}
              onChange={handleChange}
            >
              <option value="">Selecione um departamento</option>
              {departamentos.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nome}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="d-flex justify-content-end mt-4">
          <Button
            type="submit"
            className="btn gu-btn-primary"
            disabled={salvando}
          >
            {salvando ? "Salvando..." : "Cadastrar usuário"}
          </Button>
        </div>
      </form>

      {/* ===== LISTA ===== */}
      <div className="gu-card p-4">
        <h3 className="h6 fw-semibold mb-3 gu-text-primary">
          Usuários cadastrados
        </h3>

        <div className="row g-2 mb-3">
          <div className="col-12 col-md-8">
            <input
              type="text"
              className="form-control gu-input"
              placeholder="Buscar por nome, e-mail ou departamento..."
              value={filtroTexto}
              onChange={(e) => setFiltroTexto(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-4">
            <select
              className="form-select gu-input"
              value={filtroPerfil}
              onChange={(e) => setFiltroPerfil(e.target.value)}
            >
              <option value="">Todas as permissões</option>
              {perfis.map((perfil) => (
                <option key={perfil.id} value={perfil.name}>
                  {perfil.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {carregando ? (
          <p className="gu-text-muted mb-0">Carregando usuários...</p>
        ) : usuariosFiltrados.length === 0 ? (
          <p className="gu-text-muted mb-0">Nenhum usuário encontrado.</p>
        ) : (
          <div className="table-responsive">
            <table className="table gu-table align-middle mb-0">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Departamento</th>
                  <th>Ramal</th>
                  <th>Permissão</th>
                  <th className="text-end">Ações</th>
                </tr>
              </thead>
              <tbody>
                {usuariosFiltrados.map((usuario) => (
                  <React.Fragment key={usuario.id}>
                    <tr>
                      <td>{usuario.nome}</td>
                      <td>{usuario.email}</td>
                      <td>{usuario.departamentoNome || "—"}</td>
                      <td>{usuario.ramal || "—"}</td>
                      <td>
                        <span className="gu-badge">
                          {usuario.perfil?.name || "—"}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="d-flex gap-2 justify-content-end">
                          <ButtonVisualizar
                            type="button"
                            title="Gerenciar páginas visíveis"
                            aria-label={`Gerenciar páginas visíveis de ${usuario.nome}`}
                            aria-expanded={usuarioAberto === usuario.id}
                            onClick={() => toggleViews(usuario)}
                            disabled={carregandoViews}
                          />
                          <ButtonEditar
                            type="button"
                            title="Editar"
                            onClick={() => handleEditar(usuario)}
                          />
                          <ButtonDelete
                            type="button"
                            title="Excluir"
                            onClick={() => handleExcluir(usuario)}
                          />
                        </div>
                      </td>
                    </tr>
                    {usuarioAberto === usuario.id && (
                      <tr>
                        <td colSpan="6" className="gu-views-cell">
                          <section
                            className="gu-views-editor"
                            aria-label={`Páginas autorizadas de ${usuario.nome}`}
                          >
                            <div className="gu-views-editor__header">
                              <div>
                                <h3 className="h6 fw-semibold mb-1 gu-text-primary">
                                  Páginas visíveis para {usuario.nome}
                                </h3>
                                <p className="gu-text-muted mb-0">
                                  Marque as páginas que este usuário pode
                                  acessar.
                                </p>
                              </div>
                              <span className="gu-views-count">
                                {viewsSelecionadas.length} de{" "}
                                {viewsDisponiveis.length} selecionadas
                              </span>
                            </div>

                            {viewsDisponiveisAgrupadas ? (
                              <>
                                {gruposOrdenados.map((grupoNome) => (
                                  <div
                                    key={grupoNome}
                                    className="gu-views-grupo"
                                  >
                                    <div className="gu-views-grupo-header">
                                      {grupoNome}
                                    </div>
                                    <div className="gu-views-grid">
                                      {viewsDisponiveisAgrupadas[
                                        grupoNome
                                      ]?.map((view) => {
                                        const selecionada =
                                          viewsSelecionadas.includes(
                                            Number(view.viewId)
                                          );
                                          const nomeView = String(
                                            view.name || ""
                                          )
                                            .replace(/^visual\./i, "")
                                            .replaceAll(".", " ");

                                          return (
                                            <label
                                              key={view.id}
                                              className={`gu-view-option ${
                                                selecionada
                                                  ? "is-selected"
                                                  : ""
                                              }`}
                                            >
                                              <input
                                                type="checkbox"
                                                checked={selecionada}
                                                onChange={() =>
                                                  alternarViewSelecionada(
                                                    Number(view.viewId)
                                                  )
                                                }
                                              />
                                              <span>{nomeView}</span>
                                            </label>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="gu-text-muted mb-0">
                                  {carregandoViews
                                    ? "Carregando páginas..."
                                    : "Nenhuma página disponível."}
                                </p>
                              )}
                            </div>

                            <div className="gu-views-expansao__actions">
                              <Button
                                type="button"
                                className="btn gu-btn-secondary"
                                onClick={() => setUsuarioAberto(null)}
                                disabled={salvandoViews}
                              >
                                Cancelar
                              </Button>
                              <Button
                                type="button"
                                className="btn gu-btn-primary"
                                onClick={salvarViews}
                                disabled={
                                  salvandoViews || carregandoViews
                                }
                              >
                                {salvandoViews
                                  ? "Salvando..."
                                  : "Salvar páginas"}
                              </Button>
                            </div>
                          </section>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}