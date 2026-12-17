import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import Api from "../../../../../Services/EndPoint";
import Button from "../../../../../components/common/Button";
import swalBase from "../../../../../components/common/SwalBase";

export default function DetalheSuporte({ solicitacao, onFechar }) {
  const [resposta, setResposta] = useState("");
  const [status, setStatus] = useState(solicitacao?.status || "Aberto");
  const [carregando, setCarregando] = useState(false);
  const [detalhe, setDetalhe] = useState(null);

  useEffect(() => {
    const carregarDetalhe = async () => {
      if (!solicitacao?.id) return;
      try {
        const data = await Api.CallEndpoint(
          `SuporteTI/${solicitacao.id}`,
          "GET"
        );
        setDetalhe(data);
        if (data?.status) setStatus(data.status);
      } catch (error) {
        Swal.fire({ ...swalBase,
          icon: "error",
          title: "Erro ao carregar detalhes",
          text: error.message,
          background: "#141826",
          color: "#fff",
          confirmButtonColor: "#2f6fed",
        });
      }
    };
    carregarDetalhe();
  }, [solicitacao?.id]);

  const tiposProblemaNome = {
    EsqueceuSenha: "Esqueceu a senha",
    ContaBloqueada: "Conta bloqueada",
    NaoConsegueLogar: "Não consigo logar",
    RedefinirAcesso: "Redefinir acesso",
    Outro: "Outro",
  };

  const handleResponder = async (e) => {
    e.preventDefault();
    if (!resposta.trim()) {
      Swal.fire({ ...swalBase,
        icon: "warning",
        title: "Resposta obrigatória",
        text: "Digite uma resposta antes de enviar.",
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
      });
      return;
    }

    setCarregando(true);
    try {
      await Api.CallEndpoint(`SuporteTI/${solicitacao.id}/responder`, "PUT", {
        Resposta: resposta,
        Status: status,
      });
      Swal.fire({ ...swalBase,
        icon: "success",
        title: "Resposta enviada",
        text: "O solicitante será notificado por e-mail.",
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
        timer: 3000,
      });
      onFechar();
    } catch (error) {
      Swal.fire({ ...swalBase,
        icon: "error",
        title: "Erro ao responder",
        text: error.message,
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
      });
    } finally {
      setCarregando(false);
    }
  };

  const handleAlterarStatus = async () => {
    setCarregando(true);
    try {
      await Api.CallEndpoint(`SuporteTI/${solicitacao.id}/status`, "PATCH", {
        Status: status,
      });
      Swal.fire({ ...swalBase,
        icon: "success",
        title: "Status atualizado",
        text: `O status foi alterado para "${status}".`,
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
        timer: 3000,
      });
    } catch (error) {
      Swal.fire({ ...swalBase,
        icon: "error",
        title: "Erro ao atualizar status",
        text: error.message,
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
      });
    } finally {
      setCarregando(false);
    }
  };

  const d = detalhe || solicitacao;

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Solicitação #{d?.id}</h2>
          <Button className="modal-close" onClick={onFechar}>
            ×
          </Button>
        </div>

        <div className="d-flex flex-direction-column gap-4">
          <div className="modal-field">
            <label className="modal-label">Nome</label>
            <div className="modal-value">{d?.nome}</div>
          </div>

          <div className="modal-field">
            <label className="modal-label">E-mail</label>
            <div className="modal-value">{d?.email}</div>
          </div>

          <div className="modal-field">
            <label className="modal-label">Telefone</label>
            <div className="modal-value">{d?.telefone || "Não informado"}</div>
          </div>

          <div className="modal-field">
            <label className="modal-label">Tipo de problema</label>
            <div className="modal-value">
              {tiposProblemaNome[d?.tipoProblema] || d?.tipoProblema}
            </div>
          </div>

          <div className="modal-field">
            <label className="modal-label">Descrição</label>
            <div className="modal-value">{d?.descricao}</div>
          </div>

          <div className="modal-field">
            <label className="modal-label">Status atual</label>
            <div className="modal-value modal-value-readonly">{d?.status}</div>
          </div>

          {d?.resposta && (
            <div className="modal-field">
              <label className="modal-label">Resposta da TI</label>
              <div className="modal-value modal-value-readonly">
                {d?.resposta}
              </div>
              {d?.dataResposta && (
                <div
                  style={{
                    fontSize: "11px",
                    color: "#64748b",
                    marginTop: "4px",
                  }}
                >
                  Respondido em:{" "}
                  {new Date(d.dataResposta).toLocaleString("pt-BR")}
                </div>
              )}
            </div>
          )}

          <div className="modal-field">
            <label className="modal-label">Nova resposta</label>
            <textarea
              className="modal-value"
              rows="4"
              placeholder="Digite sua resposta para o solicitante..."
              value={resposta}
              onChange={(e) => setResposta(e.target.value)}
            />
          </div>

          <div className="modal-field">
            <label className="modal-label">Novo status</label>
            <select
              className="modal-value"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Aberto">Aberto</option>
              <option value="EmAndamento">Em Andamento</option>
              <option value="Resolvido">Resolvido</option>
              <option value="Fechado">Fechado</option>
            </select>
          </div>

          <div className="modal-actions">
            <Button
              className="btn btn-outline btn-sm"
              onClick={handleAlterarStatus}
              disabled={carregando}
            >
              Atualizar Status
            </Button>
            <Button
              className="btn btn-primary btn-sm"
              onClick={handleResponder}
              disabled={carregando}
            >
              {carregando ? "Enviando..." : "Enviar Resposta"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
