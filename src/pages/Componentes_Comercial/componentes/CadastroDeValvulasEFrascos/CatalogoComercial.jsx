import { Fragment, useCallback, useEffect, useState } from "react";
import Swal from "sweetalert2";
import Api, { swalBase } from "../../../../Services/EndPoint";
import Button from "../../../../components/common/Button";
import ButtonDelete from "../../../../components/common/ButtonDelete";
import "../../css/CatalogoComercial.css";

const catalogos = {
  valvulas: {
    endpoint: "Valvulas",
    titulo: "Válvulas",
    singular: "válvula",
    plural: "válvulas",
  },
  frascos: {
    endpoint: "Frascos",
    titulo: "Frascos",
    singular: "frasco",
    plural: "frascos",
  },
};

const formularioInicial = { registro: "", produto: "" };

export default function CatalogoComercial() {
  const [tipo, setTipo] = useState("valvulas");
  const [registros, setRegistros] = useState([]);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [editandoId, setEditandoId] = useState(null);
  const [formularioEdicao, setFormularioEdicao] = useState(formularioInicial);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [excluindoId, setExcluindoId] = useState(null);
  const [erro, setErro] = useState("");

  const catalogo = catalogos[tipo];

  const carregarRegistros = useCallback(async () => {
    setCarregando(true);
    setErro("");
    try {
      const resposta = await Api.CallEndpoint(catalogo.endpoint, "GET");
      const lista = resposta?.items || resposta;
      if (!Array.isArray(lista)) {
        throw new Error(
          `A API não retornou uma lista válida de ${catalogo.plural}.`
        );
      }
      setRegistros(lista);
    } catch (error) {
      setErro(error.message || `Não foi possível carregar ${catalogo.plural}.`);
    } finally {
      setCarregando(false);
    }
  }, [catalogo.endpoint, catalogo.plural]);

  useEffect(() => {
    setEditandoId(null);
    setFormulario(formularioInicial);
    setFormularioEdicao(formularioInicial);
    carregarRegistros();
  }, [carregarRegistros]);

  const alterarCampo = (event, edicao = false) => {
    const { name, value } = event.target;
    const setValores = edicao ? setFormularioEdicao : setFormulario;
    setValores((atual) => ({ ...atual, [name]: value }));
  };

  const montarDados = (valores) => ({
    registro: valores.registro.trim(),
    produto: valores.produto.trim(),
  });

  const cadastrar = async (event) => {
    event.preventDefault();
    setSalvando(true);
    setErro("");
    try {
      await Api.CallEndpoint(
        catalogo.endpoint,
        "POST",
        montarDados(formulario)
      );
      setFormulario(formularioInicial);
      await carregarRegistros();
      await Swal.fire({
        ...swalBase,
        icon: "success",
        title: `${catalogo.titulo} cadastradas`,
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      setErro(
        error.message || `Não foi possível cadastrar ${catalogo.plural}.`
      );
    } finally {
      setSalvando(false);
    }
  };

  const iniciarEdicao = (registro) => {
    if (editandoId === registro.id) {
      setEditandoId(null);
      return;
    }
    setEditandoId(registro.id);
    setFormularioEdicao({
      registro: registro.registro || "",
      produto: registro.produto || "",
    });
  };

  const salvarEdicao = async (event) => {
    event.preventDefault();
    if (editandoId === null) return;
    setSalvando(true);
    try {
      await Api.CallEndpoint(
        catalogo.endpoint,
        "PUT",
        montarDados(formularioEdicao),
        editandoId
      );
      setEditandoId(null);
      await carregarRegistros();
      await Swal.fire({
        ...swalBase,
        icon: "success",
        title: "Cadastro atualizado",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      await Swal.fire({
        ...swalBase,
        icon: "error",
        title: "Erro ao atualizar",
        text:
          error.message ||
          `Não foi possível atualizar o cadastro de ${catalogo.plural}.`,
      });
    } finally {
      setSalvando(false);
    }
  };

  const excluir = async (registro) => {
    const confirmacao = await Swal.fire({
      ...swalBase,
      icon: "warning",
      title: `Excluir ${catalogo.singular}?`,
      text: `O item ${registro.registro} - ${registro.produto} será removido permanentemente.`,
      showCancelButton: true,
      confirmButtonText: "Sim, excluir",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc3545",
    });
    if (!confirmacao.isConfirmed) return;

    setExcluindoId(registro.id);
    try {
      await Api.CallEndpoint(catalogo.endpoint, "DELETE", null, registro.id);
      if (editandoId === registro.id) setEditandoId(null);
      await carregarRegistros();
      await Swal.fire({
        ...swalBase,
        icon: "success",
        title: "Cadastro excluído",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      await Swal.fire({
        ...swalBase,
        icon: "error",
        title: "Erro ao excluir",
        text:
          error.message ||
          `Não foi possível excluir este item de ${catalogo.plural}.`,
      });
    } finally {
      setExcluindoId(null);
    }
  };

  const renderizarCampos = (valores, edicao = false) => (
    <div className="catalogo-comercial-fields">
      <label className="catalogo-comercial-field">
        <span>
          Registro <b aria-hidden="true">*</b>
        </span>
        <input
          maxLength={100}
          name="registro"
          onChange={(event) => alterarCampo(event, edicao)}
          required
          value={valores.registro}
        />
      </label>
      <label className="catalogo-comercial-field">
        <span>
          Produto <b aria-hidden="true">*</b>
        </span>
        <input
          maxLength={250}
          name="produto"
          onChange={(event) => alterarCampo(event, edicao)}
          required
          value={valores.produto}
        />
      </label>
    </div>
  );

  return (
    <main className="catalogo-comercial-page">
      <header className="catalogo-comercial-header">
        <span className="catalogo-comercial-eyebrow">Comercial</span>
        <h1>Cadastro de válvulas e frascos</h1>
        <p>
          Gerencie os itens que poderão ser informados nos pedidos dos
          representantes.
        </p>
      </header>

      <nav className="catalogo-comercial-tabs" aria-label="Tipo de cadastro">
        {Object.entries(catalogos).map(([id, item]) => (
          <Button
            aria-pressed={tipo === id}
            className={tipo === id ? "is-active" : ""}
            key={id}
            onClick={() => setTipo(id)}
            type="button"
          >
            {item.titulo}
          </Button>
        ))}
      </nav>

      <form className="catalogo-comercial-card" onSubmit={cadastrar}>
        <div className="catalogo-comercial-card-heading">
          <div>
            <h2>Cadastrar {catalogo.titulo.toLocaleLowerCase("pt-BR")}</h2>
            <p>Informe o registro e a descrição do produto.</p>
          </div>
        </div>
        {renderizarCampos(formulario)}
        {erro && (
          <p className="catalogo-comercial-error" role="alert">
            {erro}
          </p>
        )}
        <div className="catalogo-comercial-actions">
          <span>
            <b>*</b> Campos obrigatórios
          </span>
          <Button
            className="catalogo-comercial-primary"
            disabled={salvando}
            type="submit"
          >
            {salvando
              ? "Cadastrando..."
              : `Cadastrar ${catalogo.titulo.toLocaleLowerCase("pt-BR")}`}
          </Button>
        </div>
      </form>

      <section
        className="catalogo-comercial-card"
        aria-labelledby="catalogo-comercial-list-title"
      >
        <div className="catalogo-comercial-card-heading">
          <div>
            <h2 id="catalogo-comercial-list-title">
              {catalogo.titulo} cadastradas
            </h2>
            <p>
              {registros.length} {registros.length === 1 ? "item" : "itens"} no
              catálogo.
            </p>
          </div>
          <Button
            className="catalogo-comercial-secondary"
            disabled={carregando}
            onClick={carregarRegistros}
            type="button"
          >
            {carregando ? "Atualizando..." : "Atualizar lista"}
          </Button>
        </div>

        {carregando ? (
          <p className="catalogo-comercial-message" role="status">
            Carregando {catalogo.plural}...
          </p>
        ) : erro ? (
          <div className="catalogo-comercial-message" role="alert">
            <p>{erro}</p>
            <Button
              className="catalogo-comercial-secondary"
              onClick={carregarRegistros}
              type="button"
            >
              Tentar novamente
            </Button>
          </div>
        ) : registros.length === 0 ? (
          <p className="catalogo-comercial-message">
            Nenhum item cadastrado para {catalogo.plural}.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="table hc-table align-middle mb-0 table-g">
              <thead>
                <tr>
                  <th scope="col">Registro</th>
                  <th scope="col">Produto</th>
                  <th scope="col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {registros.map((registro) => (
                  <Fragment key={registro.id}>
                    <tr>
                      <td>{registro.registro}</td>
                      <td>{registro.produto}</td>
                      <td>
                        <div className="catalogo-comercial-row-actions">
                          <Button
                            className="btn-edit"
                            disabled={salvando || excluindoId === registro.id}
                            onClick={() => iniciarEdicao(registro)}
                            type="button"
                          >
                            {editandoId === registro.id
                              ? "Fechar edição"
                              : "Editar"}
                          </Button>
                          <ButtonDelete
                            disabled={salvando || excluindoId === registro.id}
                            onClick={() => excluir(registro)}
                            type="button"
                          >
                            {excluindoId === registro.id
                              ? "Excluindo..."
                              : "Excluir"}
                          </ButtonDelete>
                        </div>
                      </td>
                    </tr>
                    {editandoId === registro.id && (
                      <tr>
                        <td
                          className="catalogo-comercial-edit-cell"
                          colSpan={3}
                        >
                          <form
                            className="catalogo-comercial-edit-form"
                            onSubmit={salvarEdicao}
                          >
                            {renderizarCampos(formularioEdicao, true)}
                            <div className="catalogo-comercial-edit-actions">
                              <Button
                                className="catalogo-comercial-primary"
                                disabled={salvando}
                                type="submit"
                              >
                                {salvando ? "Salvando..." : "Salvar alterações"}
                              </Button>
                              <Button
                                className="catalogo-comercial-secondary"
                                disabled={salvando}
                                onClick={() => setEditandoId(null)}
                                type="button"
                              >
                                Cancelar
                              </Button>
                            </div>
                          </form>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
