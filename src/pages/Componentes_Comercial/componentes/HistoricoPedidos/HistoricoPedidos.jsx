import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import Api from "../../../../Services/EndPoint";
import Button from "../../../../components/common/Button";
import "../../css/HistoricoPedidos.css";

const formatarData = (valor, incluirHora = false) => {
  if (!valor) return "—";
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return "—";
  return incluirHora
    ? data.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })
    : data.toLocaleDateString("pt-BR");
};

const normalizarLista = (resposta) => {
  const lista = resposta?.items || resposta?.formularios || resposta;
  if (!Array.isArray(lista)) {
    throw new Error("A API não retornou uma lista válida de solicitações.");
  }
  return lista;
};

export default function HistoricoPedidos() {
  const [solicitacoes, setSolicitacoes] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [abertoId, setAbertoId] = useState(null);
  const [imprimirId, setImprimirId] = useState(null);

  useEffect(() => {
    if (imprimirId === null) return undefined;

    const limparImpressao = () => {
      document.body.classList.remove("printing-order");
      setImprimirId(null);
    };

    document.body.classList.add("printing-order");
    window.addEventListener("afterprint", limparImpressao);
    window.print();

    return () => {
      document.body.classList.remove("printing-order");
      window.removeEventListener("afterprint", limparImpressao);
    };
  }, [imprimirId]);

  const carregarSolicitacoes = useCallback(async () => {
    setCarregando(true);
    setErro("");
    try {
      const resposta = await Api.CallEndpoint(
        "formularios-representantes",
        "GET"
      );
      setSolicitacoes(normalizarLista(resposta));
    } catch (error) {
      setErro(
        error.message || "Não foi possível carregar o histórico de pedidos."
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarSolicitacoes();
  }, [carregarSolicitacoes]);

  const solicitacoesFiltradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    if (!termo) return solicitacoes;

    return solicitacoes.filter((solicitacao) => {
      const produtos = [
        ...(solicitacao.valvulas || []),
        ...(solicitacao.frascos || []),
      ].flatMap((produto) => [produto.registro, produto.produto]);
      const valores = [
        solicitacao.id,
        formatarData(solicitacao.data),
        solicitacao.vendedor,
        solicitacao.razaoSocial,
        solicitacao.codigoClienteCeros,
        solicitacao.aosCuidadosDe,
        solicitacao.formaEnvio,
        solicitacao.observacoes,
        solicitacao.criadoPorNome,
        ...produtos,
      ];
      return valores.some((valor) =>
        String(valor ?? "")
          .toLocaleLowerCase("pt-BR")
          .includes(termo)
      );
    });
  }, [busca, solicitacoes]);

  return (
    <main className="historico-pedidos-page">
      <header className="historico-pedidos-header">
        <div>
          <span className="historico-pedidos-eyebrow">
            Comercial · Representantes
          </span>
          <h1>Histórico de pedidos</h1>
          <p>
            Consulte todas as solicitações enviadas pelos representantes e os
            respectivos produtos.
          </p>
        </div>
        <div className="historico-pedidos-total" aria-live="polite">
          <strong>{solicitacoes.length}</strong>
          <span>
            {solicitacoes.length === 1 ? "solicitação" : "solicitações"}
          </span>
        </div>
      </header>

      <section
        className="historico-pedidos-card"
        aria-labelledby="historico-pedidos-list-title"
      >
        <div className="historico-pedidos-toolbar">
          <div>
            <h2 id="historico-pedidos-list-title">Todas as solicitações</h2>
            <p>
              Use a busca para localizar um pedido por cliente, representante,
              código ou produto.
            </p>
          </div>
          <div className="historico-pedidos-tools">
            <label className="historico-pedidos-search">
              <span className="visually-hidden">Buscar solicitações</span>
              <input
                onChange={(event) => setBusca(event.target.value)}
                placeholder="Buscar solicitações..."
                type="search"
                value={busca}
              />
            </label>
            <Button
              className="historico-pedidos-refresh"
              disabled={carregando}
              onClick={carregarSolicitacoes}
              type="button"
            >
              {carregando ? "Atualizando..." : "Atualizar"}
            </Button>
          </div>
        </div>

        {carregando ? (
          <p className="historico-pedidos-message" role="status">
            Carregando solicitações...
          </p>
        ) : erro ? (
          <div
            className="historico-pedidos-message historico-pedidos-error"
            role="alert"
          >
            <p>{erro}</p>
            <Button
              className="historico-pedidos-refresh"
              onClick={carregarSolicitacoes}
              type="button"
            >
              Tentar novamente
            </Button>
          </div>
        ) : solicitacoesFiltradas.length === 0 ? (
          <p className="historico-pedidos-message">
            {busca
              ? "Nenhuma solicitação corresponde à busca."
              : "Ainda não há solicitações cadastradas."}
          </p>
        ) : (
          <div className="table-responsive historico-pedidos-table-wrap">
            <table className="table table-hover align-middle mb-0 historico-pedidos-table">
              <thead>
                <tr>
                  <th scope="col">Pedido</th>
                  <th scope="col">Data</th>
                  <th scope="col">Cliente</th>
                  <th scope="col">Código Ceros</th>
                  <th scope="col">Representante</th>
                  <th scope="col">Itens</th>
                  <th scope="col">Registrado em</th>
                  <th scope="col">Detalhes</th>
                </tr>
              </thead>
              <tbody>
                {solicitacoesFiltradas.map((solicitacao) => {
                  const aberto = abertoId === solicitacao.id;
                  const valvulas = solicitacao.valvulas || [];
                  const frascos = solicitacao.frascos || [];
                  const quantidadeItens = valvulas.length + frascos.length;
                  return (
                    <Fragment key={solicitacao.id}>
                      <tr>
                        <td>#{solicitacao.id}</td>
                        <td>{formatarData(solicitacao.data)}</td>
                        <td>{solicitacao.razaoSocial || "—"}</td>
                        <td>{solicitacao.codigoClienteCeros || "—"}</td>
                        <td>{solicitacao.vendedor || "—"}</td>
                        <td>{quantidadeItens}</td>
                        <td>{formatarData(solicitacao.criadoEm, true)}</td>
                        <td>
                          <Button
                            aria-expanded={aberto}
                            className="historico-pedidos-details-button"
                            onClick={() =>
                              setAbertoId(aberto ? null : solicitacao.id)
                            }
                            type="button"
                          >
                            {aberto ? "Ocultar" : "Ver pedido"}
                          </Button>
                        </td>
                      </tr>
                      {aberto && (
                        <tr className="historico-pedidos-detail-row">
                          <td colSpan={8}>
                            <div className="historico-pedidos-details">
                              <dl className="historico-pedidos-data-grid">
                                <div>
                                  <dt>Aos cuidados de</dt>
                                  <dd>{solicitacao.aosCuidadosDe || "—"}</dd>
                                </div>
                                <div>
                                  <dt>Forma de envio</dt>
                                  <dd>{solicitacao.formaEnvio || "—"}</dd>
                                </div>
                                <div>
                                  <dt>Acompanha frascos</dt>
                                  <dd>
                                    {solicitacao.acompanhaFrascos
                                      ? "Sim"
                                      : "Não"}
                                  </dd>
                                </div>
                                <div>
                                  <dt>Criado por</dt>
                                  <dd>{solicitacao.criadoPorNome || "—"}</dd>
                                </div>
                                <div className="historico-pedidos-notes">
                                  <dt>Observações</dt>
                                  <dd>{solicitacao.observacoes || "—"}</dd>
                                </div>
                              </dl>
                              <div className="historico-pedidos-products">
                                <section>
                                  <h3>Válvulas</h3>
                                  {valvulas.length ? (
                                    <ul>
                                      {valvulas.map((produto) => (
                                        <li key={produto.id}>
                                          {produto.registro} · {produto.produto}{" "}
                                          <span>Qtd. {produto.quantidade}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <p>Nenhuma válvula informada.</p>
                                  )}
                                </section>
                                {solicitacao.acompanhaFrascos && (
                                  <section>
                                    <h3>Frascos</h3>
                                    {frascos.length ? (
                                      <ul>
                                        {frascos.map((produto) => (
                                          <li key={produto.id}>
                                            {produto.registro} ·{" "}
                                            {produto.produto}{" "}
                                            <span>
                                              Qtd. {produto.quantidade}
                                            </span>
                                          </li>
                                        ))}
                                      </ul>
                                    ) : (
                                      <p>Nenhum frasco informado.</p>
                                    )}
                                  </section>
                                )}
                              </div>
                              <Button
                                className="historico-pedidos-print-button"
                                onClick={() => setImprimirId(solicitacao.id)}
                                type="button"
                              >
                                Imprimir pedido
                              </Button>
                              {solicitacao.atualizadoEm && (
                                <p className="historico-pedidos-updated">
                                  Última atualização:{" "}
                                  {formatarData(solicitacao.atualizadoEm, true)}
                                </p>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="historico-pedidos-count">
          Exibindo {solicitacoesFiltradas.length} de {solicitacoes.length}{" "}
          solicitação(ões).
        </p>
      </section>
      {imprimirId !== null &&
        (() => {
          const pedido = solicitacoes.find(
            (solicitacao) => solicitacao.id === imprimirId
          );
          if (!pedido) return null;

          return (
            <article
              className="historico-pedidos-print-area"
              aria-label={`Pedido ${pedido.id} para impressão`}
            >
              <h1>Pedido #{pedido.id}</h1>
              <p className="historico-pedidos-print-subtitle">
                Pedido de representante · ConectMaster
              </p>
              <dl className="historico-pedidos-print-grid">
                <div>
                  <dt>Data do pedido</dt>
                  <dd>{formatarData(pedido.data)}</dd>
                </div>
                <div>
                  <dt>Representante</dt>
                  <dd>{pedido.vendedor || "—"}</dd>
                </div>
                <div>
                  <dt>Razão social</dt>
                  <dd>{pedido.razaoSocial || "—"}</dd>
                </div>
                <div>
                  <dt>Código Ceros</dt>
                  <dd>{pedido.codigoClienteCeros || "—"}</dd>
                </div>
                <div>
                  <dt>Aos cuidados de</dt>
                  <dd>{pedido.aosCuidadosDe || "—"}</dd>
                </div>
                <div>
                  <dt>Forma de envio</dt>
                  <dd>{pedido.formaEnvio || "—"}</dd>
                </div>
                <div>
                  <dt>Acompanha frascos</dt>
                  <dd>{pedido.acompanhaFrascos ? "Sim" : "Não"}</dd>
                </div>
                <div>
                  <dt>Registrado em</dt>
                  <dd>{formatarData(pedido.criadoEm, true)}</dd>
                </div>
                <div className="historico-pedidos-print-notes">
                  <dt>Observações</dt>
                  <dd>{pedido.observacoes || "—"}</dd>
                </div>
              </dl>
              <section className="historico-pedidos-print-products">
                <h2>Válvulas</h2>
                {pedido.valvulas?.length ? (
                  <ul>
                    {pedido.valvulas.map((produto) => (
                      <li key={produto.id}>
                        {produto.registro} · {produto.produto} — Quantidade:{" "}
                        {produto.quantidade}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Nenhuma válvula informada.</p>
                )}
              </section>
              {pedido.acompanhaFrascos && (
                <section className="historico-pedidos-print-products">
                  <h2>Frascos</h2>
                  {pedido.frascos?.length ? (
                    <ul>
                      {pedido.frascos.map((produto) => (
                        <li key={produto.id}>
                          {produto.registro} · {produto.produto} — Quantidade:{" "}
                          {produto.quantidade}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Nenhum frasco informado.</p>
                  )}
                </section>
              )}
            </article>
          );
        })()}
    </main>
  );
}
