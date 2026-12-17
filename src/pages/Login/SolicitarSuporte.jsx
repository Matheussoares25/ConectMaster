import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Button from "../../components/common/Button";
import swalBase from "../../components/common/SwalBase";
import Api from "../../Services/AuthPoint";
import "./css/Login.css";

export default function SolicitarSuporte() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [tipoProblema, setTipoProblema] = useState("EsqueceuSenha");
  const [descricao, setDescricao] = useState("");
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();
  const DomainEmail = import.meta.env.VITE_DOMAIN_EMAIL;

  const tiposProblema = [
    { value: "EsqueceuSenha", label: "Esqueci minha senha" },
    { value: "ContaBloqueada", label: "Minha conta está bloqueada" },
    { value: "NaoConsegueLogar", label: "Não consigo fazer login" },
    { value: "RedefinirAcesso", label: "Preciso redefinir meu acesso" },
    { value: "Outro", label: "Outro problema de acesso" },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!DomainEmail) {
      Swal.fire({ ...swalBase,
        icon: "error",
        title: "Configuração inválida",
        text: "Domínio de e-mail não configurado.",
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
      });
      return;
    }

    const escapedDomain = DomainEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const padraoEmail = new RegExp(`^[^\\s@]+@${escapedDomain}$`, "i");

    if (!padraoEmail.test(email)) {
      Swal.fire({ ...swalBase,
        icon: "warning",
        title: "E-mail inválido",
        text: `Por favor, insira um e-mail válido (@${DomainEmail}).`,
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
      });
      return;
    }

    if (!nome || !email || !descricao) {
      Swal.fire({ ...swalBase,
        icon: "warning",
        title: "Campos obrigatórios",
        text: "Preencha todos os campos marcados com *",
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
      });
      return;
    }

    setCarregando(true);

    try {
      await Api.CallEndpoint("SuporteTi", "POST", {
        nome,
        email,
        telefone,
        tipoProblema,
        descricao,
      });

      await Swal.fire({ ...swalBase,
        icon: "success",
        title: "Solicitação enviada!",
        text: "Nossa equipe de TI analisará sua solicitação de acesso e entrará em contato pelo e-mail informado.",
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
        timer: 4000,
      });

      navigate("/");
    } catch (error) {
      Swal.fire({ ...swalBase,
        icon: "error",
        title: "Erro ao enviar",
        text: error.message || "Tente novamente mais tarde.",
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
      });
    } finally {
      setCarregando(false);
    }
  };

  const handleVoltar = () => {
    navigate("/");
  };

  return (
    <div className="auth-page-simples">
      <div className="auth-card-simples" style={{ maxWidth: "600px" }}>
        <div className="auth-logo-simples">
          <div className="auth-logo-mark-simples">Web</div>
        </div>

        <Button
          type="button"
          className="btn btn-link btn-sm mb-3"
          onClick={handleVoltar}
          style={{ color: "#8b9cc3", textDecoration: "none" }}
        >
          ← Voltar ao login
        </Button>

        <h2 className="auth-form-title">Ajuda de Acesso</h2>

        <p className="auth-form-subtitle">
          Está com problemas para acessar o sistema? Informe abaixo o que está
          acontecendo.
        </p>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="input-group">
            <label className="input-label">
              Nome completo <span className="text-danger">*</span>
            </label>
            <input
              className="auth-input"
              type="text"
              placeholder="Seu nome completo"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              maxLength={150}
              required
              autoComplete="name"
            />
          </div>

          <div className="input-group">
            <label className="input-label">
              E-mail <span className="text-danger">*</span>
            </label>
            <input
              className="auth-input"
              type="email"
              placeholder="seuemail@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value.toLowerCase())}
              maxLength={150}
              required
              autoComplete="email"
            />
          </div>

          <div className="input-group">
            <label className="input-label">Telefone (opcional)</label>
            <input
              className="auth-input"
              type="tel"
              placeholder="(11) 99999-9999"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              maxLength={20}
              autoComplete="tel"
            />
          </div>

          <div className="input-group">
            <label className="input-label">
              Qual é o problema? <span className="text-danger">*</span>
            </label>
            <select
              className="auth-input"
              value={tipoProblema}
              onChange={(e) => setTipoProblema(e.target.value)}
              required
            >
              {tiposProblema.map((tipo) => (
                <option key={tipo.value} value={tipo.value}>
                  {tipo.label}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">
              Descreva o problema <span className="text-danger">*</span>
            </label>
            <textarea
              className="auth-input"
              rows="6"
              placeholder="Ex: esqueci minha senha e não consigo redefinir / minha conta está bloqueada após várias tentativas / não consigo logar com meu e-mail corporativo..."
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              maxLength={2000}
              required
            />
            <small className="text-muted">Máximo 2000 caracteres</small>
          </div>

          <Button
            type="submit"
            className="auth-button"
            disabled={carregando}
            aria-busy={carregando}
          >
            {carregando ? "Enviando..." : "Solicitar Ajuda"}
          </Button>
        </form>

        <p
          className="signup-text mt-3"
          style={{ fontSize: "0.85rem", color: "#8b9cc3" }}
        >
          Ao enviar, a equipe de TI receberá sua solicitação e entrará em
          contato pelo e-mail informado para ajudar a restaurar seu acesso.
        </p>
      </div>
    </div>
  );
}
