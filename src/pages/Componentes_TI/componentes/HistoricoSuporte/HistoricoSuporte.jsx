import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import Api from "../../../../Services/EndPoint";
import DetalheSuporte from "./Componentes/DetalheSuporte";
import "./css/historicoSuporte.css";

export default function HistoricoSuporte() {
  const [solicitacoes, setSolicitacoes] = useState([]);
  const [detalheAberto, setDetalheAberto] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [filtroStatus, setFiltroStatus] = useState("todos");

  const statusOpcoes = [
    { chave: "todos", label: "Todos" },
    { chave: "Aberto", label: "Aberto" },
    { chave: "EmAndamento", label: "Em Andamento" },
    { chave: "Resolvido", label: "Resolvido" },
    { chave: "Fechado", label: "Fechado" },
  ];

  useEffect(() => {
    carregarSolicitacoes();
  }, []);

  const carregarSolicitacoes = async () => {
    setCarregando(true);
    try {
      const data = await Api.CallEndpoint("SuporteTI", "GET");
      setSolicitacoes(Array.isArray(data) ? data : []);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Erro ao carregar solicitações",
        text: error.message,
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
      });
    } finally {
      setCarregando(false);
    }
  };

  const solicitacoesFiltradas = solicitacoes.filter((s) => {
    if (filtroStatus === "todos") return true;
    return s.status === filtroStatus;
  });

  const tiposProblemaNome = {
    EsqueceuSenha: "Esqueceu a senha",
    ContaBloqueada: "Conta bloqueada",
    NaoConsegueLogar: "Não consigo logar",
    RedefinirAcesso: "Redefinir acesso",
    Outro: "Outro",
  };

  return (
    <div className="suporte-page">
      <div className="suporte-header">
        <div>
          <h1 className="suporte-title">Solicitações de Suporte</h1>
          <p className="suporte-subtitle">
            Acompanhe e responda às solicitações de ajuda de acesso dos usuários.
          </p>
        </div>
        <div className="suporte-toolbar">
          <select
            className="modal-value"
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
          >
            {statusOpcoes.map((s) => (
              <option key={s.chave} value={s.chave}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            className="btn btn-primary btn-sm"
            onClick={carregarSolicitacoes}
            disabled={carregando}
          >
            {carregando ? "Carregando..." : "Atualizar"}
          </button>
        </div>
      </div>

      {carregando ? (
        <div className="carregando-centralizado">
          <p>Carregando solicitações...</p>
        </div>
      ) : solicitacoesFiltradas.length === 0 ? (
        <div className="suporte-vazia">
          <p>Nenhuma solicitação encontrada.</p>
        </div>
      ) : (
        <div className="suporte-grid">
          {solicitacoesFiltradas.map((s) => (
            <div
              key={s.id}
              className="suporte-card"
              onClick={() => setDetalheAberto(s)}
            >
              <div className="suporte-card-header">
                <h3 className="suporte-card-titulo">
                  Solicitação #{s.id}
                </h3>
                <span
                  className={`suporte-card-status status-${s.status}`}
                >
                  {s.status}
                </span>
              </div>
              <p className="suporte-card-tipo">
                {tiposProblemaNome[s.tipoProblema] || s.tipoProblema}
              </p>
              <p className="suporte-card-descricao">
                {s.descricao}
              </p>
              <div className="suporte-card-meta">
                <span>
                  👤 {s.nome}
                </span>
                <span>
                  📧 {s.email}
                </span>
                <span>
                  📅 {new Date(s.dataCriacao).toLocaleDateString("pt-BR")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {detalheAberto && (
        <DetalheSuporte
          solicitacao={detalheAberto}
          onFechar={() => {
            setDetalheAberto(null);
            carregarSolicitacoes();
          }}
        />
      )}
    </div>
  );
}