// src/App.jsx
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { useEffect } from "react";
import Login from "./pages/Login/Login";
import Home from "./pages/Home/Home";
import PainelControle from "./pages/Componentes_Adm/Componentes/PainelControle/PainelControle";
import PrivateRoute from "./Services/PrivateRoute";
import AbrirChamado from "./pages/Componentes_TI/componentes/AbrirChamado/AberturaDeChamado";
import DpMoveisPage from "./pages/Componentes_TI/componentes/DpMoveis/DpMoveisPage";
import EmailsPage from "./pages/Componentes_TI/componentes/Emails/EmailsPage";
import AbrirServico from "./pages/Componentes_Adm/Componentes/Servicos/AbrirServico/AbrirServico";
import HistoricoChamados from "./pages/Componentes_TI/componentes/HistoricoChamados/HistoricoChamados";
import Api from "./Services/EndPoint";
import Estoque from "./pages/Estoques/Estoque";
import HistoricoServiços from "./pages/Componentes_Adm/Componentes/Servicos/HistoricoServiços/HistoricoServiços";
import AbrirChamadoCompras from "./pages/Componentes_Compras/Componentes/AbrirChamadoCompras";
import HistoricoChamadosCompras from "./pages/Componentes_Compras/Componentes/HistoricoChamados/HistoricoChamadosCompras";
import ChamadosComprasStandby from "./pages/Componentes_Adm/Componentes/Standby/Standby";
import ControlePortaria from "./pages/Portaria/ControlePortaria";
import FormularioP from "./pages/Portaria/FormularioP";
import CadastroDeValvulasEFrascos from "./pages/Componentes_Comercial/componentes/CadastroDeValvulasEFrascos/CadastroDeValvulasEFrascosPage";
import FormularioRepresentantes from "./pages/Componentes_Comercial/componentes/FormularioRepresentantes/FormularioRepresentantesPage";
import HistoricoPedidosPage from "./pages/Componentes_Comercial/componentes/HistoricoPedidos/HistoricoPedidosPage";
import TILayout from "./pages/Componentes_TI/TILayout";
import ComprasLayout from "./pages/Componentes_Compras/ComprasLayout";
import AdmLayout from "./pages/Componentes_Adm/AdmLayout";
import HistoricoSuporte from "./pages/Componentes_TI/componentes/HistoricoSuporte/HistoricoSuporte";
import SolicitacaoSuporte from "./pages/Login/SolicitarSuporte";

function normalizarNome(nome) {
  if (!nome) return "";
  return nome
    .toLowerCase()
    .replace(/[àáâãäå]/g, "a")
    .replace(/[èéêë]/g, "e")
    .replace(/[ìíîï]/g, "i")
    .replace(/[òóôõö]/g, "o")
    .replace(/[ùúûü]/g, "u")
    .replace(/[ç]/g, "c")
    .replace(/[ñ]/g, "n")
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const rotasPublicas = ["/", "/FormularioP", "/solicitar-suporte"];
  const precisaViews = !rotasPublicas.includes(location.pathname);

  useEffect(() => {
    if (!precisaViews) return;

    const carregarViews = async () => {
      try {
        const response = await Api.CallEndpoint("UsuarioView/me", "GET");

        // A API agora retorna views agrupadas por grupo:
        // [{ grupo: "TI", views: [{ id, nome, nomeLimpo, grupo }] }, ...]
        // Achata para um array plano de nomes limpos normalizados
        const viewsLista = response
          .flatMap((grupo) =>
            (grupo.views || []).map(
              (v) =>
                normalizarNome(v.nomeLimpo || v.nome || "").replace(
                  /^visual/,
                  ""
                )
            )
          )
          .filter(Boolean);

        localStorage.setItem("views", JSON.stringify(viewsLista));
      } catch (error) {
        console.error("Erro ao carregar permissões:", error);
      }
    };

    carregarViews();
    const intervalo = setInterval(carregarViews, 15000);

    return () => clearInterval(intervalo);
  }, [precisaViews]);

  return (
    <Routes>
      <Route path="/" element={<Login />} />

      <Route
        path="/home"
        element={
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        }
      />

      <Route
        path="/painelControle"
        element={
          <PrivateRoute>
            <AdmLayout activeId="painelcontrole">
              <PainelControle />
            </AdmLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/chamadoscomprasstandby"
        element={
          <PrivateRoute>
            <AdmLayout activeId="historicostandby">
              <ChamadosComprasStandby />
            </AdmLayout>
          </PrivateRoute>
        }
      />

      <Route path="/solicitar-suporte" element={<SolicitacaoSuporte />} />

      <Route
        path="/historicosuporte"
        element={
          <PrivateRoute>
            <TILayout activeId="Suporte Ti">
              <HistoricoSuporte />
            </TILayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/abrirChamado"
        element={
          <PrivateRoute>
            <TILayout activeId="Abrir chamado Ti">
              <AbrirChamado />
            </TILayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/dpmoveis"
        element={
          <PrivateRoute>
            <TILayout activeId="dpmoveis">
              <DpMoveisPage />
            </TILayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/emails"
        element={
          <PrivateRoute>
            <TILayout activeId="emails">
              <EmailsPage />
            </TILayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/historicochamados"
        element={
          <PrivateRoute>
            <TILayout activeId="Historico chamados Ti">
              <HistoricoChamados />
            </TILayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/abrirchamadocompras"
        element={
          <PrivateRoute>
            <ComprasLayout activeId="abrirchamadocompras">
              <AbrirChamadoCompras />
            </ComprasLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/historicochamadoscompras"
        element={
          <PrivateRoute>
            <ComprasLayout activeId="historicochamadocompras">
              <HistoricoChamadosCompras />
            </ComprasLayout>
          </PrivateRoute>
        }
      />

      <Route
        path="/AbrirOrdemServico"
        element={
          <PrivateRoute>
            <AdmLayout activeId="ordemservico">
              <AbrirServico />
            </AdmLayout>
          </PrivateRoute>
        }
      />

      <Route
        path="/HistoricoOrdemServico"
        element={
          <PrivateRoute>
            <AdmLayout activeId="servicosgeral">
              <HistoricoServiços />
            </AdmLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/estoque/:id"
        element={
          <PrivateRoute>
            <Estoque />
          </PrivateRoute>
        }
      />
      <Route
        path="/ControlePortaria"
        element={
          <PrivateRoute>
            <ControlePortaria />
          </PrivateRoute>
        }
      />
      <Route path="/FormularioP" element={<FormularioP />} />

      <Route
        path="/cadastrodevalvulasefrascos"
        element={
          <PrivateRoute>
            <CadastroDeValvulasEFrascos />
          </PrivateRoute>
        }
      />
      <Route
        path="/formulariorepresentantes"
        element={
          <PrivateRoute>
            <FormularioRepresentantes />
          </PrivateRoute>
        }
      />
      <Route
        path="/historicopedidos"
        element={
          <PrivateRoute>
            <HistoricoPedidosPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/catalogo-comercial"
        element={
          <PrivateRoute>
            <CadastroDeValvulasEFrascos />
          </PrivateRoute>
        }
      />
      <Route
        path="/pedidos-representantes"
        element={
          <PrivateRoute>
            <FormularioRepresentantes />
          </PrivateRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
