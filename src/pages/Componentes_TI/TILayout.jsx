import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Api from "../../Services/EndPoint";
import swalBase from "../../components/common/SwalBase";
import Button from "../../components/common/Button";
import "./css/TILayout.css";

const itensMenu = [
  {
    id: "Abrir chamado Ti",
    titulo: "Abrir chamado Ti",
    rota: "/abrirChamado",
    views: ["Abrir chamado Ti"],
  },
  {
    id: "Historico chamados Ti",
    titulo: "Histórico de chamados",
    rota: "/historicochamados",
    views: ["Historico chamados Ti"],
  },
  {
    id: "Suporte Ti",
    titulo: "Solicitações de Suporte",
    rota: "/historicosuporte",
    views: ["Suporte Ti"],
  },
  {
    id: "dpmoveis",
    titulo: "Dp Móveis",
    rota: "/dpmoveis",
    views: ["dpmoveis", "cadastrodpmovel", "listadpmovel"],
  },
  {
    id: "emails",
    titulo: "Gerenciar e-mails",
    rota: "/emails",
    views: ["ti", "cadastroemail", "listaemails"],
  },
];

const lerUsuario = () => {
  try {
    return (
      JSON.parse(localStorage.getItem("user")) ||
      JSON.parse(sessionStorage.getItem("user")) ||
      {}
    );
  } catch {
    return {};
  }
};

export default function TILayout({ activeId, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user] = useState(lerUsuario);
  const [views, setViews] = useState([]);
  const [carregandoViews, setCarregandoViews] = useState(true);

  useEffect(() => {
    let mounted = true;

    const carregarViews = async () => {
      try {
        const resposta = await Api.CallEndpoint("UsuarioView/me", "GET");
        if (!Array.isArray(resposta)) {
          throw new Error("A API não retornou uma lista válida de views.");
        }
        if (mounted) {
          // A API retorna views agrupadas por grupo:
          // [{ grupo: "TI", views: [{ id, nome, nomeLimpo, grupo }] }, ...]
          // Achata para um array plano de nomes com "visual."
          const viewsLista = resposta
            .flatMap((grupo) =>
              (grupo.views || []).map((v) => v.nome || "")
            )
            .filter(Boolean);
          setViews(viewsLista);
        }
      } catch (error) {
        if (mounted) {
          await Swal.fire({
            ...swalBase,
            icon: "error",
            title: "Erro ao carregar permissões",
            text:
              error.message ||
              "Não foi possível verificar o acesso ao módulo de TI.",
          });
        }
      } finally {
        if (mounted) setCarregandoViews(false);
      }
    };

    carregarViews();
    return () => {
      mounted = false;
    };
  }, []);

  const itensVisiveis = itensMenu.filter((item) =>
    item.views.some((view) => views.includes(view))
  );
  const itemAtivo = itensMenu.find((item) => item.id === activeId);
  const temAcesso = itemAtivo?.views.some((view) => views.includes(view));

  const selecionarItem = (item) => {
    if (location.pathname !== item.rota) navigate(item.rota);
  };

  return (
    <div className="panel-wrapper ti-panel" data-bs-theme="dark">
      <div className="d-flex ti-panel-layout" style={{ minHeight: "100vh" }}>
        <aside className="home-sidebar ti-sidebar">
          <div>
            <div className="d-flex align-items-center gap-2 mb-4 px-1">
              <Button
                aria-label="Voltar para início"
                className="btn btn-sm panel-back-btn d-flex align-items-center justify-content-center"
                onClick={() => navigate("/home")}
                type="button"
              >
                ←
              </Button>
              <div className="panel-logo-mark d-flex align-items-center justify-content-center fw-bold">
                C
              </div>
              <span className="home-logo-text">ConectMaster</span>
            </div>

            <nav aria-label="Navegação de Tecnologia da Informação">
              <ul className="nav nav-pills flex-column gap-1">
                {itensVisiveis.map((item) => (
                  <li className="nav-item" key={item.id}>
                    <Button
                      aria-current={activeId === item.id ? "page" : undefined}
                      className={`nav-link w-100 text-start d-flex align-items-center gap-2 panel-nav-link ${
                        activeId === item.id ? "active" : ""
                      }`}
                      onClick={() => selecionarItem(item)}
                      type="button"
                    >
                      <span>{item.titulo}</span>
                    </Button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="d-flex align-items-center gap-2 pt-3 border-top border-secondary-subtle">
            <div className="panel-user-avatar d-flex align-items-center justify-content-center fw-semibold">
              {user?.nome?.[0]?.toUpperCase() || "?"}
            </div>
            <div className="d-flex flex-column overflow-hidden">
              <span className="small fw-semibold text-truncate">
                {user?.nome || "Usuário"}
              </span>
              <span className="text-muted" style={{ fontSize: "11px" }}>
                {user?.perfil}
              </span>
            </div>
          </div>
        </aside>

        <main className="flex-grow-1 p-5 panel-content ti-panel-content">
          {carregandoViews ? (
            <p className="text-muted" role="status">
              Carregando permissões...
            </p>
          ) : !temAcesso ? (
            <p className="text-muted" role="alert">
              Você não tem acesso a esta página de TI.
            </p>
          ) : (
            <div className="ti-page-content">{children}</div>
          )}
        </main>
      </div>
    </div>
  );
}
