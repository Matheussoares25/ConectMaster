// src/pages/Login.jsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Button from "../../components/common/Button";
import swalBase from "../../components/common/SwalBase";

//services
import Api from "../../Services/AuthPoint";

//css
import "./css/Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const requisicaoEmAndamento = useRef(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (requisicaoEmAndamento.current) return;

    if (!email || !senha) {
      Swal.fire({ ...swalBase,
        icon: "error",
        title: "Erro",
        text: "Preencha todos os campos.",
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
      });
      return;
    }

    requisicaoEmAndamento.current = true;
    setCarregando(true);

    try {
      const resposta = await Api.CallEndpoint("LoginCad/login", "POST", {
        email,
        senha,
      });

      localStorage.setItem("views", JSON.stringify(resposta.user.views));
      sessionStorage.setItem("token", resposta.token);
      sessionStorage.setItem("user", JSON.stringify(resposta.user));

      await Swal.fire({ ...swalBase,
        icon: "success",
        title: "Bem-vindo!",
        text: "Login realizado com sucesso.",
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
        timer: 2000,
      });
      navigate("/Home");
    } catch (error) {
      Swal.fire({ ...swalBase,
        icon: "error",
        title: "Erro ao fazer login.",
        text: error.error || "Verifique suas credenciais e tente novamente.",
        background: "#141826",
        color: "#fff",
        confirmButtonColor: "#2f6fed",
      });
    } finally {
      requisicaoEmAndamento.current = false;
      setCarregando(false);
    }
  };

  useEffect(() => {
    const lembrarDeMim = localStorage.getItem("lembrarDeMim");
    if (lembrarDeMim) {
      document.getElementById("lembrarDeMim").checked = true;
      const email = JSON.parse(localStorage.getItem("user")).email;
      setEmail(email);
    }
  }, []);

  return (
    <div className="auth-page-simples">
      <div className="auth-card-simples">
        <div className="auth-logo-simples">
          <div className="auth-logo-mark-simples">Web</div>
        </div>

        <h2 className="auth-form-title">Acessar conta</h2>

        <p className="auth-form-subtitle">
          Informe suas credenciais para continuar
        </p>

        <form onSubmit={handleLogin} className="auth-form">
          <div className="input-group">
            <label className="input-label">E-mail</label>
            <input
              className="auth-input"
              type="email"
              placeholder="seuemail@empresa.com"
              autoCapitalize="none"
              value={email}
              onChange={(e) => setEmail(e.target.value.toLowerCase())}
            />
          </div>

          <div className="input-group">
            <div className="input-label-row">
              <label className="input-label">Senha</label>

              <a
                href="#"
                className="forgot-link"
                onClick={(e) => e.preventDefault()}
              >
                Esqueci minha senha
              </a>
            </div>

            <div className="password-wrapper">
              <input
                className="auth-input"
                type={mostrarSenha ? "text" : "password"}
                placeholder="••••••••"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />

              <Button
                type="button"
                className="toggle-password"
                onClick={() => setMostrarSenha(!mostrarSenha)}
              >
                {mostrarSenha ? "Ocultar" : "Mostrar"}
              </Button>
            </div>
          </div>

          <Button
            type="submit"
            className="auth-button"
            disabled={carregando}
            aria-busy={carregando}
          >
            {carregando ? "Entrando..." : "Entrar"}
          </Button>
        </form>

        <p className="signup-text">
          Não tem uma conta?{" "}
          <a
            href="#"
            className="signup-link"
            onClick={(e) => {
              e.preventDefault();
              navigate("/solicitar-suporte");
            }}
          >
            Solicitar ao Time de TI
          </a>
        </p>
      </div>
    </div>
  );
}
