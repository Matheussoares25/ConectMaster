import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import Api from "../../../../Services/EndPoint";
import swalBase from "../../../../components/common/SwalBase";
import Button from "../../../../components/common/Button";
import "../../css/PedidoRepresentante.css";

const hojeLocal = () => {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
};

const lerUsuario = () => {
  try {
    return (
      JSON.parse(localStorage.getItem("user") || "null") ||
      JSON.parse(sessionStorage.getItem("user") || "null") ||
      {}
    );
  } catch {
    return {};
  }
};

const novaLinhaProduto = () => ({
  catalogoId: "",
  registro: "",
  produto: "",
  quantidade: "1",
});
const rotuloProduto = (produto) => `${produto.registro} · ${produto.produto}`;

const criarFormularioInicial = (vendedor = "") => ({
  vendedor,
  data: hojeLocal(),
  razaoSocial: "",
  codigoClienteCeros: "",
  aosCuidadosDe: "",
  formaEnvio: "",
  observacoes: "",
  acompanhaFrascos: false,
});

const converterProdutos = (produtos) =>
  produtos.map((produto) => ({
    registro: produto.registro.trim(),
    produto: produto.produto.trim(),
    quantidade: Number(produto.quantidade),
  }));

export default function PedidoRepresentante() {
  const usuario = lerUsuario();
  const [formulario, setFormulario] = useState(() =>
    criarFormularioInicial(usuario?.nome || "")
  );
  const [valvulas, setValvulas] = useState([novaLinhaProduto()]);
  const [frascos, setFrascos] = useState([novaLinhaProduto()]);
  const [catalogos, setCatalogos] = useState({ valvulas: [], frascos: [] });
  const [errosCatalogo, setErrosCatalogo] = useState({
    valvulas: "",
    frascos: "",
  });
  const [carregandoCatalogos, setCarregandoCatalogos] = useState(true);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    let mounted = true;

    const carregarCatalogo = async (endpoint, nome) => {
      try {
        const resposta = await Api.CallEndpoint(endpoint, "GET");
        const lista = resposta?.items || resposta;
        if (!Array.isArray(lista)) {
          throw new Error(`A API não retornou uma lista válida de ${nome}.`);
        }
        return { lista, erro: "" };
      } catch (error) {
        return {
          lista: [],
          erro: error.message || `Não foi possível carregar ${nome}.`,
        };
      }
    };

    const carregarCatalogos = async () => {
      const [resultadoValvulas, resultadoFrascos] = await Promise.all([
        carregarCatalogo("Valvulas", "válvulas"),
        carregarCatalogo("Frascos", "frascos"),
      ]);

      if (mounted) {
        setCatalogos({
          valvulas: resultadoValvulas.lista,
          frascos: resultadoFrascos.lista,
        });
        setErrosCatalogo({
          valvulas: resultadoValvulas.erro,
          frascos: resultadoFrascos.erro,
        });
        setCarregandoCatalogos(false);
      }
    };

    carregarCatalogos();
    return () => {
      mounted = false;
    };
  }, []);

  const alterarCampo = (event) => {
    const { name, value } = event.target;
    setFormulario((atual) => ({
      ...atual,
      [name]: name === "acompanhaFrascos" ? value === "true" : value,
    }));
  };

  const alterarProduto = (tipo, index, campo, valor) => {
    const atualizar = tipo === "valvulas" ? setValvulas : setFrascos;
    atualizar((atuais) =>
      atuais.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [campo]: valor } : item
      )
    );
  };

  const selecionarProduto = (tipo, index, catalogoId) => {
    const produtoSelecionado = catalogos[tipo].find(
      (item) => String(item.id) === catalogoId
    );
    const atualizar = tipo === "valvulas" ? setValvulas : setFrascos;
    atualizar((atuais) =>
      atuais.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              catalogoId,
              registro: produtoSelecionado?.registro || "",
              produto: produtoSelecionado?.produto || "",
            }
          : item
      )
    );
  };

  const enviarPedido = async (event) => {
    event.preventDefault();

    const linhasValvulasValidas = valvulas.every(
      (item) =>
        catalogos.valvulas.some(
          (catalogo) => String(catalogo.id) === item.catalogoId
        ) && Number(item.quantidade) > 0
    );
    const linhasFrascosValidas =
      !formulario.acompanhaFrascos ||
      frascos.every(
        (item) =>
          catalogos.frascos.some(
            (catalogo) => String(catalogo.id) === item.catalogoId
          ) && Number(item.quantidade) > 0
      );

    if (!linhasValvulasValidas || !linhasFrascosValidas) {
      await Swal.fire({
        ...swalBase,
        icon: "warning",
        title: "Confira os produtos",
        text: "Selecione um produto cadastrado e informe uma quantidade válida em todas as linhas.",
      });
      return;
    }

    setEnviando(true);
    try {
      await Api.CallEndpoint("formularios-representantes", "POST", {
        vendedor: formulario.vendedor.trim(),
        data: `${formulario.data}T12:00:00.000Z`,
        razaoSocial: formulario.razaoSocial.trim(),
        codigoClienteCeros: formulario.codigoClienteCeros.trim(),
        aosCuidadosDe: formulario.aosCuidadosDe.trim(),
        formaEnvio: formulario.formaEnvio.trim(),
        observacoes: formulario.observacoes.trim(),
        acompanhaFrascos: formulario.acompanhaFrascos,
        valvulas: converterProdutos(valvulas),
        frascos: formulario.acompanhaFrascos ? converterProdutos(frascos) : [],
      });

      await Swal.fire({
        ...swalBase,
        icon: "success",
        title: "Pedido cadastrado",
        text: "O pedido foi enviado com sucesso.",
      });
      setFormulario(criarFormularioInicial(usuario?.nome || ""));
      setValvulas([novaLinhaProduto()]);
      setFrascos([novaLinhaProduto()]);
    } catch (error) {
      await Swal.fire({
        ...swalBase,
        icon: "error",
        title: "Não foi possível cadastrar o pedido",
        text: error.message || "Ocorreu um erro ao enviar o pedido.",
      });
    } finally {
      setEnviando(false);
    }
  };

  const renderizarProdutos = (titulo, tipo, produtos, atualizarLista) => (
    <section
      className="pedido-representante-section"
      aria-labelledby={`pedido-${tipo}-titulo`}
    >
      <div className="pedido-representante-section-heading">
        <div>
          <h2 id={`pedido-${tipo}-titulo`}>{titulo}</h2>
          <p>
            Selecione os itens cadastrados e informe a quantidade solicitada.
          </p>
        </div>
        <Button
          className="pedido-representante-add-button"
          onClick={() =>
            atualizarLista((atuais) => [...atuais, novaLinhaProduto()])
          }
          type="button"
        >
          + Adicionar item
        </Button>
      </div>

      <div className="pedido-representante-products">
        {produtos.map((item, index) => (
          <div
            className="pedido-representante-product-row"
            key={`${tipo}-${index}`}
          >
            <div className="pedido-representante-field">
              <label htmlFor={`produto-${tipo}-${index}`}>
                Produto cadastrado <b aria-hidden="true">*</b>
              </label>
              <select
                disabled={
                  carregandoCatalogos ||
                  Boolean(errosCatalogo[tipo]) ||
                  catalogos[tipo].length === 0
                }
                id={`produto-${tipo}-${index}`}
                onChange={(event) =>
                  selecionarProduto(tipo, index, event.target.value)
                }
                required
                value={item.catalogoId}
              >
                <option value="">
                  {carregandoCatalogos
                    ? "Carregando opções..."
                    : catalogos[tipo].length === 0 && !errosCatalogo[tipo]
                    ? tipo === "valvulas"
                      ? "Nenhuma válvula cadastrada"
                      : "Nenhum frasco cadastrado"
                    : "Selecione"}
                </option>
                {catalogos[tipo].map((produto) => (
                  <option key={produto.id} value={String(produto.id)}>
                    {rotuloProduto(produto)}
                  </option>
                ))}
              </select>
              {catalogos[tipo].length === 0 &&
                !carregandoCatalogos &&
                !errosCatalogo[tipo] && (
                  <small className="pedido-representante-field-hint">
                    {tipo === "valvulas"
                      ? "Nenhuma válvula cadastrada."
                      : "Nenhum frasco cadastrado."}
                  </small>
                )}
              {errosCatalogo[tipo] && (
                <small className="pedido-representante-field-hint" role="alert">
                  {errosCatalogo[tipo]}
                </small>
              )}
            </div>
            <label className="pedido-representante-field pedido-representante-quantity">
              <span>
                Quantidade de {titulo.toLocaleLowerCase("pt-BR")}{" "}
                <b aria-hidden="true">*</b>
              </span>
              <input
                min="1"
                onChange={(event) =>
                  alterarProduto(tipo, index, "quantidade", event.target.value)
                }
                required
                type="number"
                value={item.quantidade}
              />
            </label>
            <Button
              aria-label={`Remover ${titulo.toLocaleLowerCase("pt-BR")} ${
                index + 1
              }`}
              className="pedido-representante-remove-button"
              disabled={produtos.length === 1}
              onClick={() =>
                atualizarLista((atuais) =>
                  atuais.filter((_, itemIndex) => itemIndex !== index)
                )
              }
              type="button"
            >
              Remover
            </Button>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <main className="pedido-representante-page">
      <header className="pedido-representante-header">
        <span className="pedido-representante-eyebrow">
          Comercial · Representantes
        </span>
        <h1>Cadastro de pedido</h1>
        <p>Preencha os dados do cliente e inclua os produtos solicitados.</p>
      </header>

      <form className="pedido-representante-card" onSubmit={enviarPedido}>
        <section
          className="pedido-representante-section"
          aria-labelledby="pedido-dados-titulo"
        >
          <div className="pedido-representante-section-heading">
            <div>
              <h2 id="pedido-dados-titulo">Dados do pedido</h2>
              <p>Identifique o representante, o cliente e a forma de envio.</p>
            </div>
          </div>
          <div className="pedido-representante-grid">
            <label className="pedido-representante-field">
              <span>
                Representante <b aria-hidden="true">*</b>
              </span>
              <input
                autoComplete="name"
                maxLength={150}
                name="vendedor"
                onChange={alterarCampo}
                required
                value={formulario.vendedor}
              />
            </label>
            <label className="pedido-representante-field">
              <span>
                Data do pedido <b aria-hidden="true">*</b>
              </span>
              <input
                name="data"
                onChange={alterarCampo}
                required
                type="date"
                value={formulario.data}
              />
            </label>
            <label className="pedido-representante-field pedido-representante-field-wide">
              <span>
                Razão social <b aria-hidden="true">*</b>
              </span>
              <input
                autoComplete="organization"
                maxLength={250}
                name="razaoSocial"
                onChange={alterarCampo}
                required
                value={formulario.razaoSocial}
              />
            </label>
            <label className="pedido-representante-field">
              <span>
                Código do cliente (Ceros) <b aria-hidden="true">*</b>
              </span>
              <input
                maxLength={100}
                name="codigoClienteCeros"
                onChange={alterarCampo}
                required
                value={formulario.codigoClienteCeros}
              />
            </label>
            <label className="pedido-representante-field">
              <span>
                Aos cuidados de <b aria-hidden="true">*</b>
              </span>
              <input
                autoComplete="name"
                maxLength={150}
                name="aosCuidadosDe"
                onChange={alterarCampo}
                required
                value={formulario.aosCuidadosDe}
              />
            </label>
            <label className="pedido-representante-field">
              <span>
                Forma de envio <b aria-hidden="true">*</b>
              </span>
              <input
                maxLength={150}
                name="formaEnvio"
                onChange={alterarCampo}
                placeholder="Ex.: Transportadora, retirada..."
                required
                value={formulario.formaEnvio}
              />
            </label>
            <label className="pedido-representante-field">
              <span>
                Acompanha frascos? <b aria-hidden="true">*</b>
              </span>
              <select
                name="acompanhaFrascos"
                onChange={alterarCampo}
                value={String(formulario.acompanhaFrascos)}
              >
                <option value="false">Não</option>
                <option value="true">Sim</option>
              </select>
              <small className="pedido-representante-field-hint">
                {formulario.acompanhaFrascos
                  ? "Informe abaixo os frascos e as quantidades deste pedido."
                  : "Selecione Sim para adicionar frascos e suas quantidades."}
              </small>
            </label>
            <label className="pedido-representante-field pedido-representante-field-wide">
              <span>
                Observações <b aria-hidden="true">*</b>
              </span>
              <textarea
                maxLength={1000}
                name="observacoes"
                onChange={alterarCampo}
                required
                rows={4}
                value={formulario.observacoes}
              />
            </label>
          </div>
        </section>

        {renderizarProdutos("Válvulas", "valvulas", valvulas, setValvulas)}
        {formulario.acompanhaFrascos &&
          renderizarProdutos("Frascos", "frascos", frascos, setFrascos)}

        <footer className="pedido-representante-actions">
          <p>
            <b>*</b> Campos obrigatórios
          </p>
          <Button
            className="pedido-representante-submit"
            disabled={enviando}
            type="submit"
          >
            {enviando ? "Enviando pedido..." : "Cadastrar pedido"}
          </Button>
        </footer>
      </form>
    </main>
  );
}
