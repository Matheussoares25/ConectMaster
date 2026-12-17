# Mapeamento do Front-End - ConectMaster

> Documentação técnica da estrutura, rotas, componentes e fluxos do front-end React do sistema ConectMaster.

---

## 📁 Estrutura do Projeto

```
C:\Users\ti2\Documents\ConectMaster\
├── 📦 Vite + React 18
├── 📁 src/
│   ├── 🎨 assets/
│   ├── 📄 pages/                    # Páginas principais
│   │   ├── 🏠 Home/                 # Dashboard principal
│   │   ├── 🔐 Login/                # Autenticação
│   │   ├── 🚪 Portaria/             # Controle de acesso
│   │   ├── 📦 Estoques/             # Gestão de estoque
│   │   ├── 🧩 Componentes_Adm/      # Módulo Administração
│   │   ├── 💻 Componentes_TI/       # Módulo TI
│   │   ├── 🛒 Componentes_Compras/  # Módulo Compras
│   │   └── 💼 Componentes_Comercial/ # Módulo Comercial
│   ├── 🔧 Services/                 # Camada de API
│   │   ├── AuthPoint.js             # Login (sem Bearer token)
│   │   ├── EndPoint.js              # API autenticada (com Bearer)
│   │   └── PrivateRoute.jsx         # Proteção de rotas
│   ├── 🎨 Themes/
│   │   └── icons.jsx                # SVG icons inline
│   ├── 🧩 components/               # Componentes compartilhados
│   │   ├── 🔘 Button.jsx            # Botão genérico (classe base: `btn`)
│   │   └── 🗑 ButtonDelete.jsx      # Botão de exclusão (classe base: `btn btn-danger`)
│   ├── App.jsx                      # Roteamento principal
│   └── main.jsx                     # Entry point
├── 📄 package.json
├── ⚙️ vite.config.js
└── 🌐 index.html
```

---

## 🛣️ Roteamento (App.jsx)

| Rota | Componente | Layout | Permissão (View) |
|------|------------|--------|------------------|
| `/` | Login | Público | - |
| `/home` | Home + Sidebar | PrivateRoute | Token válido |
| `/painelControle` | PainelControle | AdmLayout | `visual.painelcontrole` |
| `/chamadoscomprasstandby` | ChamadosComprasStandby | AdmLayout | `visual.historicostandby` |
| `/abrirChamado` | AbrirChamado | TILayout | `visual.abrirchamado` |
| `/dpmoveis` | DpMoveisPage | TILayout | `visual.dpmoveis` |
| `/emails` | EmailsPage | TILayout | `visual.cadastroemail` / `visual.listaemails` |
| `/historicochamados` | HistoricoChamados | TILayout | `visual.historicochamados` |
| `/abrirchamadocompras` | AbrirChamadoCompras | ComprasLayout | `visual.abrirchamadocompras` |
| `/historicochamadoscompras` | HistoricoChamadosCompras | ComprasLayout | `visual.historicochamadocompras` |
| `/AbrirOrdemServico` | AbrirServico | AdmLayout | `visual.ordemservico` |
| `/HistoricoOrdemServico` | HistoricoServiços | AdmLayout | `visual.servicosgeral` |
| `/estoque/:id` | Estoque | PrivateRoute | `visual.estoques` |
| `/ControlePortaria` | ControlePortaria | PrivateRoute | - |
| `/FormularioP` | FormularioP | Público | - |
| `/cadastrodevalvulasefrascos` | CadastroDeValvulasEFrascos | PrivateRoute | `visual.cadastrodpmovel` |
| `/formulariorepresentantes` | FormularioRepresentantes | PrivateRoute | `visual.cadastroemail` |
| `/historicopedidos` | HistoricoPedidosPage | PrivateRoute | - |
| `/catalogo-comercial` | CadastroDeValvulasEFrascos | PrivateRoute | - |
| `/pedidos-representantes` | FormularioRepresentantes | PrivateRoute | - |

---

## 🎯 3 Layouts Principais

### TILayout (`src/pages/Componentes_TI/TILayout.jsx`)

```javascript
const itensMenu = [
  { id: "abrirchamado", titulo: "Abrir chamado", rota: "/abrirChamado", views: ["abrirchamado"] },
  { id: "historicochamados", titulo: "Histórico de chamados", rota: "/historicochamados", views: ["historicochamados"] },
  { id: "dpmoveis", titulo: "Dp Móveis", rota: "/dpmoveis", views: ["dpmoveis", "cadastrodpmovel", "listadpmovel"] },
  { id: "emails", titulo: "Gerenciar e-mails", rota: "/emails", views: ["ti", "cadastroemail", "listaemails"] },
];
```

- **Filtro**: `item.views.some(view => views.includes(view))`
- **Verificação de acesso**: `temAcesso = itemAtivo?.views.some(view => views.includes(view))`

### AdmLayout (`src/pages/Componentes_Adm/AdmLayout.jsx`)

```javascript
const itensMenu = [
  { id: "ordemservico", titulo: "Abrir serviço", rota: "/AbrirOrdemServico" },
  { id: "servicosgeral", titulo: "Histórico de ordens de serviço", rota: "/HistoricoOrdemServico" },
  { id: "painelcontrole", titulo: "Painel de controle", rota: "/painelControle" },
  { id: "historicostandby", titulo: "Chamados de Compras em standby", rota: "/chamadoscomprasstandby" },
];
```

- **Filtro**: `views.includes(item.id)` (usa o `id` direto como view)
- **Verificação**: `temAcesso = views.includes(activeId)`

### ComprasLayout (`src/pages/Componentes_Compras/ComprasLayout.jsx`)

```javascript
const itensMenu = [
  { id: "abrirchamadocompras", titulo: "Abrir chamado", rota: "/abrirchamadocompras", views: ["abrirchamadocompras"] },
  { id: "historicochamadocompras", titulo: "Histórico de chamados", rota: "/historicochamadoscompras", views: ["historicochamadocompras"] },
];
```

- **Filtro**: `item.views.some(view => views.includes(view))`

---

## 🔐 Autenticação & Camada de API

### AuthPoint.js (`src/Services/AuthPoint.js`)
**Uso**: Login (público, sem token)

```javascript
static async CallEndpoint(setor, method, body = null, id = null) {
  // SEM Authorization header
  const options = { method, headers: { 'Content-Type': 'application/json' } };
  const response = await fetch(`${API_URL}/${setor}`, options);
  
  // Salva no storage:
  // localStorage.setItem("views", JSON.stringify(resposta.user.views));
  // sessionStorage.setItem("token", resposta.token);
  // sessionStorage.setItem("user", JSON.stringify(resposta.user));
}
```

### EndPoint.js (`src/Services/EndPoint.js`)
**Uso**: Todas as demais chamadas autenticadas

```javascript
static async CallEndpoint(setor, method, body = null, id = null, responseType = "json") {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const isFormData = body instanceof FormData;
  
  const options = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
    },
  };
  
  // Eventos globais:
  // window.dispatchEvent(new Event("loading:start"));
  // window.dispatchEvent(new Event("loading:end"));
  // window.dispatchEvent(new Event("auth:expired")); // no 401
  
  // Tratamento de erros:
  // 401 → limpa storage, mostra Swal, reload
  // 400 → validação
  // 403 → permissão
  // 404 → não encontrado
  // 409 → conflito
}
```

### PrivateRoute.jsx (`src/Services/PrivateRoute.jsx`)

```javascript
export default function PrivateRoute({ children }) {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? children : <Navigate to="/" />;
}
```

---

## 🧩 Páginas & Componentes Principais

### Home / Dashboard (`src/pages/Home/`)

| Arquivo | Responsabilidade |
|---------|------------------|
| `Home.jsx` | Container principal, logout via SweetAlert2 |
| `Sidebar.jsx` | Menu lateral com 10 seções, filtro por views/roles |
| `AcessosGeral.jsx` | Componente central renderizado por múltiplos menus |
| `BuscaMoedas.jsx` | Cotação de moedas |
| `Config.jsx` | Configurações do usuário |

#### Sidebar - Menu Principal (`Sidebar.jsx`)

```javascript
const sidebarItems = [
  { id: 'inicio', title: 'Início', roles: 'all', content: <AcessosGeral idContent={4}/> },
  { id: 'buscarMoedas', title: 'Buscar valor Moedas', roles: 'all', content: <CotacaoMoeda/> },
  { id: 'estoque', title: 'Estoques', content: <AcessosGeral idContent={5}/> },
  { id: 'ti', title: 'TI', content: <AcessosGeral idContent={3}/>, idContent: 3 },
  { id: 'compras', title: 'Compras', content: <AcessosGeral idContent={2}/>, idContent: 2 },
  { id: 'comercial', title: 'Comercial', content: <AcessosGeral idContent={7}/> },
  { id: 'adm', title: 'ADM', content: <AcessosGeral idContent={1}/>, idContent: 1 },
  { id: 'configuracoes', title: 'Configurações', content: <Config/> },
  { id: 'portaria', title: 'Portaria', content: <AcessosGeral idContent={6}/> },
];
```

**Filtro de exibição:**
```javascript
const views = JSON.parse(localStorage.getItem("views")) || [];
const viewsLimpa = views.map(v => v.replace("visual.", ""));

const permitidoPorView = viewsLimpa.includes(item.id);
const permitidoPorRole = !item.roles || item.roles.includes(user?.perfil);
return permitidoPorView && permitidoPorRole;
```

---

### Módulo TI (`src/pages/Componentes_TI/componentes/`)

| Componente | Rota | Descrição | Endpoints API |
|------------|------|-----------|---------------|
| `AbrirChamado` | `/abrirChamado` | Formulário novo chamado + lista "Meus Chamados" | `POST /chamados`, `GET /chamados/me` |
| `HistoricoChamados` | `/historicochamados` | Lista completa de chamados TI | `GET /chamados` |
| `DpMoveisPage` | `/dpmoveis` | CRUD Dp Móveis + download PDF termo | `GET/POST/PUT/DELETE /DpMoveis`, `GET /DpMoveis/{id}/termo` |
| `EmailsPage` | `/emails` | CRUD Emails + toggle Ativo/Inativo | `GET/POST/PUT/PATCH/DELETE /Emails` |

#### AbrirChamado - Sub-componentes
- `FormularioChamado` - Form de criação
- `MeusChamados` - Lista filtrada por usuário logado

---

### Módulo Compras (`src/pages/Componentes_Compras/`)

| Componente | Rota | Descrição | Endpoints API |
|------------|------|-----------|---------------|
| `AbrirChamadoCompras` | `/abrirchamadocompras` | Criar chamado + upload anexos XLS/XLSX | `POST /ChamadosCompras`, `POST /ChamadosCompras/{id}/upload` |
| `HistoricoChamadosCompras` | `/historicochamadoscompras` | Lista com filtros (meus, standby, aprovados) | `GET /ChamadosCompras`, `/me`, `/standby`, `/aprovados` |
| `ChamadosComprasStandby` (ADM) | `/chamadoscomprasstandby` | Aprovar/Manifestar/Contestar standby | `PUT /{id}/standby`, `POST /{id}/manifestacao`, `POST /{id}/contestacao` |

---

### Módulo Comercial (`src/pages/Componentes_Comercial/componentes/`)

| Componente | Rota | Descrição |
|------------|------|-----------|
| `CadastroDeValvulasEFrascos` | `/cadastrodevalvulasefrascos`, `/catalogo-comercial` | CRUD Válvulas/Frascos isolados (sem formulário) |
| `FormularioRepresentantes` | `/formulariorepresentantes`, `/pedidos-representantes` | Formulário completo com Válvulas + Frascos vinculados |
| `HistoricoPedidosPage` | `/historicopedidos` | Histórico de pedidos dos representantes |

---

### Módulo ADM (`src/pages/Componentes_Adm/`)

| Componente | Rota | Layout | Descrição |
|------------|------|--------|-----------|
| `PainelControle` | `/painelControle` | AdmLayout | Dashboard administrativo |
| `AbrirServico` | `/AbrirOrdemServico` | AdmLayout | Ordem de Serviço (cliente, carga, rota, transporte, fiscal) |
| `HistoricoServiços` | `/HistoricoOrdemServico` | AdmLayout | Lista OS com filtros de status |
| `ChamadosComprasStandby` | `/chamadoscomprasstandby` | AdmLayout | Gestão de standby/aprovação de compras |

---

### Módulo Portaria (`src/pages/Portaria/`)

| Componente | Rota | Descrição |
|------------|------|-----------|
| `ControlePortaria` | `/ControlePortaria` | Lista acessos + cadastro veículos (2 tabs) |
| `FormularioP` | `/FormularioP` | **Público** - Formulário de portaria (AllowAnonymous) |
| `ListaAcessos` | (componente) | Grid de acessos com ações entrada/saída |
| `CadastroVeiculo` | (componente) | CRUD veículos |

---

### Estoque (`src/pages/Estoques/`)

| Componente | Rota | Descrição |
|------------|------|-----------|
| `Estoque` | `/estoque/:id` | Lista itens de um estoque específico |
| `GET /api/estoques/{id}/itens` | - | Carrega itens do estoque |

---

## 🎨 Temas, Estilos & UI

| Tecnologia | Detalhes |
|------------|----------|
| **Framework CSS** | Bootstrap 5 (classes utilitárias: `d-flex`, `nav-pills`, `btn`, `card`, `text-muted`, etc.) |
| **Dark Mode** | `data-bs-theme="dark"` nos wrappers principais (`panel-wrapper`) |
| **CSS** | Arquivos `.css` por componente (ex: `TILayout.css`, `AdmLayout.css`) |
| **Ícones** | SVG inline em `src/Themes/icons.jsx` (293 linhas, 20+ ícones) |
| **Notificações** | SweetAlert2 com tema customizado dark (`background: "#141826"`, `confirmButtonColor: "#2f6fed"`) |
| **Formulários** | Controlled components com `useState`, validação client-side |

### Exemplo de ícone (icons.jsx):
```javascript
export const icons = {
  ti: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  ),
  // ... 19 outros ícones
};
```

### 🔘 Componentes de Botão

| Componente | Caminho | Classe base | Uso |
|------------|---------|-------------|-----|
| `Button` | `src/components/common/Button.jsx` | `btn` | Botão genérico. A aparência é definida via `className` (ex: `btn btn-primary`, `btn btn-danger`, classes customizadas do CSS da página). Não recebe mais props `variant` ou `size`. |
| `ButtonDelete` | `src/components/common/ButtonDelete.jsx` | `btn btn-danger` | Botão de ação destrutiva (excluir, apagar, remover). Vermelho por padrão, sobrescrevível via `className`. |

```javascript
// Exemplo de uso
import Button from "../../components/common/Button";
import ButtonDelete from "../../components/common/ButtonDelete";

// Botão genérico (estilo definido no CSS da página ou via classe Bootstrap)
<Button className="btn btn-primary" onClick={salvar}>Cadastrar</Button>
<Button className="gu-btn-icon" onClick={editar}>✎</Button>

// Botão de exclusão
<ButtonDelete onClick={excluir}>🗑</ButtonDelete>
<ButtonDelete className="btn-sm gu-btn-icon" title="Excluir" onClick={excluir}>🗑</ButtonDelete>

// O texto "Deletar" é renderizado automaticamente pelo componente ButtonDelete,
// não sendo necessário passar children/text interno.
```

---


## 🔑 Sistema de Permissões (Views) no Front-End

### Carregamento
```javascript
// Em App.jsx (intervalo 15s) e nos Layouts (mount)
const response = await Api.CallEndpoint("UsuarioView/me", "GET");
localStorage.setItem("views", JSON.stringify(response));
```

### Estrutura das Views
```javascript
// Vem da API como: ["visual.abrirchamado", "visual.historicochamados", ...]
const views = JSON.parse(localStorage.getItem("views")) || [];
const viewsLimpa = views.map(v => v.replace("visual.", ""));
// Resultado: ["abrirchamado", "historicochamados", ...]
```

### Verificação nos Layouts

| Layout | Lógica |
|--------|--------|
| **TILayout** | `item.views.some(view => views.includes(view))` |
| **AdmLayout** | `views.includes(item.id)` (id = view) |
| **ComprasLayout** | `item.views.some(view => views.includes(view))` |
| **Sidebar** | `viewsLimpa.includes(item.id)` + `roles` check |

### Mapeamento View → Menu/Layout

| View (limpa) | Menu/Layout | Componente |
|--------------|-------------|------------|
| `abrirchamado` | TILayout → AbrirChamado | `AbrirChamado` |
| `historicochamados` | TILayout → HistoricoChamados | `HistoricoChamados` |
| `dpmoveis` | TILayout → DpMoveisPage | `DpMoveisPage` |
| `cadastroemail` / `listaemails` | TILayout → EmailsPage | `EmailsPage` |
| `abrirchamadocompras` | ComprasLayout → AbrirChamadoCompras | `AbrirChamadoCompras` |
| `historicochamadocompras` | ComprasLayout → HistoricoChamadosCompras | `HistoricoChamadosCompras` |
| `ordemservico` | AdmLayout → AbrirServico | `AbrirServico` |
| `servicosgeral` | AdmLayout → HistoricoServiços | `HistoricoServiços` |
| `painelcontrole` | AdmLayout → PainelControle | `PainelControle` |
| `historicostandby` | AdmLayout → ChamadosComprasStandby | `ChamadosComprasStandby` |

---

## 📋 Resumo Técnico

| Aspecto | Detalhe |
|---------|---------|
| **Framework** | React 18 + Vite |
| **Roteamento** | React Router v6 (`BrowserRouter`, `Routes`, `Route`, `Navigate`) |
| **Estado Global** | `localStorage` / `sessionStorage` (token, user, views) |
| **Estado Local** | `useState`, `useEffect`, `useRef`, `useNavigate`, `useLocation`, `useParams` |
| **API Client** | Fetch API wrapper customizado (`AuthPoint` + `EndPoint`) |
| **UI Library** | Bootstrap 5 (via CDN ou instalado) + CSS customizado |
| **Ícones** | SVG inline (React components) |
| **Modais/Alerts** | SweetAlert2 |
| **Autenticação** | JWT via `Authorization: Bearer <token>` |
| **Permissões** | Baseado em Views (`UsuarioView/me`) - controle no front e back |
| **Build** | `npm run build` → saída em `dist/` |
| **Dev Server** | `npm run dev` (Vite HMR) |
| **Lint** | oxlint (`.oxlintrc.json`) |

---

## 🔄 Fluxos Principais

### Login
```
1. Usuário acessa "/"
2. Login.jsx → handleLogin()
3. AuthPoint.CallEndpoint("LoginCad/login", "POST", {email, senha})
4. Sucesso → salva token, user, views no storage
5. navigate("/home")
6. App.jsx → carrega views via UsuarioView/me (intervalo 15s)
```

### Acesso a Rota Protegida
```
1. Usuário navega para "/abrirChamado"
2. PrivateRoute verifica token
3. TILayout monta → carrega views (UsuarioView/me)
4. Filtra menu por views do usuário
5. Se tem acesso → renderiza children (AbrirChamado)
6. Se não tem → "Você não tem acesso a esta página de TI."
```

### Criação de Chamado TI
```
1. AbrirChamado → FormularioChamado
2. Usuário preenche: título, categoria, prioridade, descrição, setor, email
3. Submit → EndPoint.CallEndpoint("chamados", "POST", dados)
4. Sucesso → SweetAlert2 sucesso → navega para histórico ou limpa form
```

### Upload de Anexo (Compras)
```
1. AbrirChamadoCompras → input type="file" (accept=".xls,.xlsx")
2. FormData → EndPoint.CallEndpoint(`ChamadosCompras/${id}/upload`, "POST", formData)
3. responseType: "blob" para download
4. Sucesso → atualiza lista de anexos
```

---

## 📦 Build & Deploy

```bash
# Desenvolvimento
npm run dev        # Vite dev server com HMR

# Produção
npm run build      # Gera pasta dist/ otimizada

# Preview build
npm run preview    # Serve dist/ localmente
```

### Variáveis de Ambiente
```bash
# .env.development
VITE_API_URL=http://localhost:5000/api

# .env.production
VITE_API_URL=https://api.seudominio.com/api
```

---

## 📝 Arquivos de Configuração Principais

| Arquivo | Propósito |
|---------|-----------|
| `vite.config.js` | Configuração Vite (plugins, proxy, build) |
| `package.json` | Dependências, scripts, metadata |
| `.oxlintrc.json` | Regras de lint (oxlint) |
| `index.html` | Entry HTML, meta tags, title |
| `main.jsx` | React root render, imports globais (CSS, Bootstrap) |

---

*Documento gerado automaticamente a partir da análise do código-fonte em `C:\Users\ti2\Documents\ConectMaster\src`*