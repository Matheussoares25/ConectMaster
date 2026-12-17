import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Api from "../../Services/EndPoint";
import Button from "../../components/common/Button";
import swalBase from "../../components/common/SwalBase";
import "./css/AdmLayout.css";

const itensMenu = [
  { id: "ordemservico", titulo: "Abrir serviço", rota: "/AbrirOrdemServico" },
  {
    id: "servicosgeral",
    titulo: "Histórico de ordens de serviço",
    rota: "/HistoricoOrdemServico",
  },
  {
    id: "painelcontrole",
    titulo: "Painel de controle",
    rota: "/painelControle",
  },
  {
    id: "historicostandby",
    titulo: "Chamados de Compras em standby",
    rota: "/chamadoscomprasstandby",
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

export default function AdmLayout({ activeId, children }) {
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
          throw new Error("A API não retornou uma lista válida de permissões.");
        }
        if (mounted) {
          // A API retorna views agrupadas por grupo:
          // [{ grupo: "TI", views: [{ id, nome, nomeLimpo, grupo }] }, ...]
          // Achata para um array plano de nomes sem "visual."
          const viewsLista = resposta
            .flatMap((grupo) =>
              (grupo.views || []).map((v) => {
                const nome = v.nome || "";
                return nome.replace(/^visual\./, "");
              })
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
              "Não foi possível verificar o acesso ao módulo ADM.",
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

  const itensVisiveis = itensMenu.filter((item) => views.includes(item.id));
  const temAcesso = views.includes(activeId);

  const selecionarItem = (item) => {
    if (location.pathname !== item.rota) navigate(item.rota);
  };

  return (
    <div className="panel-wrapper adm-panel" data-bs-theme="dark">
      <div className="d-flex adm-panel-layout" style={{ minHeight: "100vh" }}>
        <aside className="home-sidebar adm-sidebar">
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

            <nav aria-label="Navegação de Administração">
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

        <main className="flex-grow-1 p-5 panel-content adm-panel-content">
          {carregandoViews ? (
            <p className="text-muted" role="status">
              Carregando permissões...
            </p>
          ) : !temAcesso ? (
            <p className="text-muted" role="alert">
              Você não tem acesso a esta página de Administração.
            </p>
          ) : (
            <div className="adm-page-content">{children}</div>
          )}
        </main>
      </div>
    </div>
  );
}
