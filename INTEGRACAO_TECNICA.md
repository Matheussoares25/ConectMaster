# Integração Técnica - ConectMaster API

## Visão geral
Este documento descreve a API REST do sistema **ConectMaster**, uma plataforma de gestão de chamados, acessos e cadastros organizacionais. A API segue padrão **CRUD** com controle de permissões por perfil de usuário.

## Base URL
- `https://{host}/api/{controller}`
- Todos os endpoints requerem autenticação via JWT ou sessão (exceto `POST /api/acessos` e `GET /api/veiculos` que podem ser `AllowAnonymous`).

## Autenticação e Segurança
- **JWT Token** ou autenticação de sessão padrão ASP.NET Core
- Cada endpoint verifica permissões via `User.TemPermissao("Nome da Permissão")`
- Roles disponíveis: `Administrador`
- Retornos `403 Forbid` quando usuário não tem permissão
- Retornos `401 Unauthorized` quando não autenticado

---

## Mapeamento Completo de Controladores

### 1. `api/acessos` - Acessos de Veículos
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/acessos` | Lista todos os registros de acesso | `Visualizar acessos` |
| `GET` | `/api/acessos/{id:int}` | Retorna registro específico | `Visualizar acessos` |
| `POST` | `/api/acessos` | Cria novo registro (AllowAnonymous - público) | Nenhuma |
| `PUT` | `/api/acessos/{id:int}` | Atualiza registro | `Visualizar acessos` |
| `DELETE` | `/api/acessos/{id:int}` | Remove registro | `Visualizar acessos` |
| `PATCH` | `/api/acessos/{id:int}/entrada` | Registra entrada de acesso | `Visualizar acessos` |
| `PATCH` | `/api/acessos/{id:int}/saida` | Registra saída de acesso | `Visualizar acessos` |

**Observação:** Endpoint de upload/entrada/saida de veículos.

---

### 2. `api/acessos` - (Continuação)
- **PATCH `/api/acessos/{id:int}/entrada`**: `acesso.Data_entrada = DateTime.UtcNow; acesso.Verificado = true;`
- **PATCH `/api/acessos/{id:int}/saida`**: `acesso.Data_saida = DateTime.UtcNow; acesso.Liberado = false;`

---

### 3. `api/acessos` - Upload/Download de Veículos
- O controle de veículos está integrado aos acessos via `Acesso.Veiculo` e `Acesso.Veiculos`.

---

### 4. `api/acessos` - Segurança
- `POST /api/acessos` pode ser acessado publicamente (`[AllowAnonymous]`)
- Outros métodos exigem autenticação e permissões adequadas.

---

### 5. `api/veiculos` - Veículos
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/veiculos` | Lista todos os veículos (AllowAnonymous) | Nenhuma |
| `GET` | `/api/veiculos/{id:int}` | Retorna veículo específico | Nenhuma |
| `POST` | `/api/veiculos` | Cadastra novo veículo | `Inserir veiculo` |
| `PUT` | `/api/veiculos/{id:int}` | Atualiza veículo | `Editar veiculo` |
| `DELETE` | `/api/veiculos/{id:int}` | Remove veículo | `Apagar veiculo` |

**Restrição:** Não permite excluir veículo se estiver vinculado a acessos (`possuiAcessos` check).

**Campo:** Apenas `Modelo` é obrigatório nos DTOs.

---

### 6. `api/usuarios` - Usuários
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/usuarios` | Lista todos os usuários com perfil/departamento | `Visualizar usuarios` |
| `GET` | `/api/usuarios/{id}` | Retorna usuário específico | `Visualizar usuarios` |
| `POST` | `/api/usuarios` | Cria novo usuário (hasheia senha) | `Criar Usuario` |
| `PUT` | `/api/usuarios/{id:int}` | Atualiza dados do usuário | `Editar usuarios` |
| `DELETE` | `/api/usuarios/{id:int}` | Remove usuário | `Apagar usuarios` (Apenas Admin) |

**Modelos:**
- `UsuarioResponse`: `Id`, `Nome`, `Email`, `Ramal`, `Telefone`, `DepartamentoNome`, `Perfil` (`Id`, `Name`)
- Retorna `409 Conflict` se e-mail já cadastrado
- Login via `POST /api/login-cad`

---

### 7. `api/login-cad` - Autenticação
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/api/login-cad/login` | Autentica usuário e retorna JWT token |

**DTOs:**
- `LoginRequestDto`: `Email`, `Senha`
- `LoginResponseDto`: `Token`, `User` (`UsuarioRespostaDto`)
- `UsuarioRespostaDto`: `Id`, `Nome`, `Email`, `Ramal`, `Telefone`, `DepartamentoNome`, `Perfil`, `Views` (lista de names)

**Fluxo de Login:**
1. Busca usuário por e-mail
2. Valida senha (hash ou texto puro dependendo da configuração)
3. Carrega permissões do perfil
4. Gera token JWT com claims de permissões
5. Retorna usuário com views e perfil

**Configurações JWT:** Ler em `appsettings.json` chaves `Jwt:Key`, `Jwt:Issuer`, `Jwt:Audience`.

---

### 8. `api/chamados` - Chamados TI
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/chamados` | Lista todos os chamados TI | `Visualizar chamados` |
| `GET` | `/api/chamados/{id:int}` | Retorna chamado específico | `Visualizar chamados` |
| `GET` | `/api/chamados/me` | Lista chamados do usuário logado | `Visualizar chamados` |
| `POST` | `/api/chamados` | Cria chamado TI | `Criar chamados` |
| `PUT` | `/api/chamados/{id}/fechar` | Fecha chamado | `Editar chamados` |
| `PUT` | `/api/chamados/{id}` | Atualiza status do chamado | `Editar chamados` |
| `DELETE` | `/api/chamados/{id:int}` | Exclui chamado | `Apagar chamados` |

**Modelos:**
- `ChamadoResponse`: `Id`, `Titulo`, `Descricao`, `Status`, `Categoria`, `Prioridade`, `Setor`, `Email`, `DataAbertura`, `DataAlteracao`, `DataFechamento`, `Usuario` (resumido)
- `ChamadoCriacaoDto`: `Titulo`, `Descricao`, `Categoria`, `Prioridade`, `Setor`, `Email`, `Status`

---

### 9. `api/chamadoscompras` - Chamados Compras
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/chamadoscompras` | Lista todos os chamados de compras | `Visualizar chamados Compras` |
| `GET` | `/api/chamadoscompras/{id:int}` | Chamado específico | `Visualizar chamados Compras` |
| `GET` | `/api/chamadoscompras/me` | Chamados do usuário logado (Compras) | `Visualizar chamados Compras` |
| `GET` | `/api/chamadoscompras/standby` | Lista chamados em standby | `Visualizar chamados Compras` |
| `GET` | `/api/chamadoscompras/aprovados` | Lista chamados aprovados | `Visualizar chamados Compras` |
| `POST` | `/api/chamadoscompras` | Cria chamado Compras | `Abrir chamado Compras` |
| `POST` | `/api/chamadoscompras/{id:int}/manifestacao` | Registra manifestação | `Aprovar chamados e cotacao Compras` |
| `POST` | `/api/chamadoscompras/{id:int}/contestacao` | Registra contestação | `Aprovar chamados e cotacao Compras` |
| `PUT` | `/api/chamadoscompras/{id:int}/fechar` | Fecha chamado Compras | `Editar chamados Compras` |
| `PUT` | `/api/chamadoscompras/{id:int}/standby` | Define standby/approve | `Editar chamados Compras` |
| `DELETE` | `/api/chamadoscompras/{id:int}` | Exclui chamado Compras | `Apagar chamados Compras` |
| `POST` | `/api/chamadoscompras/{id:int}/upload` | Upload de anexo (XLS/XLSX, até 10MB) | `Editar chamados Compras` ou próprio usuário |
| `GET` | `/api/chamadoscompras/{id:int}/arquivos/{arquivoId:int}` | Download de anexo | `Visualizar chamados Compras` |

**Modelos DTOs:**
- `ChamadoComprasCriacaoDto`: `Titulo`, `Descricao`, `Categoria`, `Prioridade`, `Setor`, `Email`, `Status`
- `ChamadoComprasDTO`: `Status`
- `ChamadoComprasResponse`: Todos os campos mais `Aprovado`, `standby`, `Manifestacao`, `Contestacao`, `DataAprovacao`, `Arquivos`

**Upload de Arquivos:**
- Aceita `.xls` ou `.xlsx`
- Limite: 10 MB
- Campo form-data: `arquivo`

---

### 10. `api/perfis` - Perfis de Usuário
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/perfis` | Lista todos os perfis | `Visualizar perfis` |
| `GET` | `/api/perfis/geral` | Lista perfis com contagem de usuários e permissões | `Visualizar perfis` |
| `GET` | `/api/perfis/{id}` | Retorna perfil específico | `Visualizar perfis` |
| `POST` | `/api/perfis` | Cria novo perfil | `Criar perfis` |
| `PUT` | `/api/perfis/{id}` | Atualiza nome do perfil | `Editar perfis` |
| `DELETE` | `/api/perfis/{id}` | Remove perfil | `Apagar perfis` (Role: `Administrador`) |

**Relação:** Cada perfil pode ter múltiplas permissões (`PerfilPermissoes`).

---

### 11. `api/permissoes` - Permissões do Sistema
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/permissoes` | Lista todas as permissões | `Visualizar permissoes` |
| `GET` | `/api/permissoes/{id}` | Retorna permissão específica | `Visualizar permissoes` |
| `POST` | `/api/permissoes` | Cria nova permissão | `Criar permissoes` |
| `PUT` | `/api/permissoes/{id}` | Atualiza nome da permissão | `Editar permissoes` |
| `DELETE` | `/api/permissoes/{id}` | Remove permissão | `Apagar permissoes` |

**Estados:** Permissões são vinculadas a perfis via tabela `PerfilPermissao`.

---

### 12. `api/departamentos` - Departamentos
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/departamentos` | Lista todos os departamentos | `Visualizar departamentos` |
| `GET` | `/api/departamentos/{id}` | Retorna departamento específico | `Visualizar departamentos` |
| `POST` | `/api/departamentos` | Cria novo departamento | `Criar departamentos` |
| `PUT` | `/api/departamentos/{id}` | Atualiza departamento | `Editar departamentos` |
| `DELETE` | `/api/departamentos/{id}` | Remove departamento | `Apagar departamentos` |

**Validação:** Verifica se nome já existe antes de criar/atualizar.

---

### 13. `api/estoques` - Estoques
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/estoques` | Lista todos os estoques | `Visualizar estoques` |
| `GET` | `/api/estoques/{id:int}` | Estoque específico | `Visualizar estoques` |
| `POST` | `/api/estoques` | Cria novo estoque | `Criar formularios` (note o nome!) |
| `PUT` | `/api/estoques/{id:int}` | Atualiza estoque | `Editar` (implicit) |
| `DELETE` | `/api/estoques/{id:int}` | Remove estoque | `Apagar` (verifica itens filhos) |

**Observação Importante:** O método `POST` exige permissão `Criar formularios` (provavelmente um naming inconsistency - deve ser `Criar estoques`).

**Restrição:** Não permite excluir estoque que tenha itens (`EstoqueItens`).

---

### 14. `api/estoques/{estoqueId:int}/itens` - Itens do Estoque
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/estoques/{estoqueId}/itens` | Lista itens de um estoque específico | `Visualizar itens estoque` |
| `GET` | `/api/estoques/{estoqueId}/itens/{id:int}` | Item específico | `Visualizar itens estoque` |
| `POST` | `/api/estoques/{estoqueId}/itens` | Cria novo item no estoque | `Visualizar itens estoque` |
| `PUT` | `/api/estoques/{estoqueId}/itens/{id:int}` | Atualiza item | `Visualizar itens estoque` |
| `DELETE` | `/api/estoques/{estoqueId}/itens/{id:int}` | Remove item | `Visualizar itens estoque` |

**Parâmetros:** Requer `estoqueId` (ID do estoque pai) e `id` (ID do item).

---

### 15. `api/formularios-representantes` - Formulários de Representantes
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/formularios-representantes` | Lista todos os formulários | `Visualizar formulários representantes` |
| `GET` | `/api/formularios-representantes/{id:int}` | Formulário específico | `Visualizar formulários representantes` |
| `POST` | `/api/formularios-representantes` | Cria novo formulário | `Criar formulários representantes` |
| `PUT` | `/api/formularios-representantes/{id:int}` | Atualiza formulário | `Editar formulários representantes` |
| `DELETE` | `/api/formularios-representantes/{id:int}` | Remove formulário | `Apagar formulários representantes` |

**Dados Enriquecidos:** Inclui `Valvulas` e `Frascos` relacionais nas respostas.

**DTOs:**
- `FormularioRepresentantesDto`: `Vendedor`, `Data`, `RazaoSocial`, `CodigoClienteCeros`, `AosCuidadosDe`, `FormaEnvio`, `Observacoes`, `AcompanhaFrascos`, `Valvulas`, `Frascos`
- Validação: Pelo menos uma válvula é obrigatória; se `AcompanhaFrascos = SIM`, frascos são obrigatórios.

---

### 16. `api/frascos` - Frascos (isolados, sem formulário)
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/frascos` | Lista frascos não associados a formulários | `Visualizar frascos` |
| `GET` | `/api/frascos/{id:int}` | Frasco específico (sem formulário) | `Visualizar frascos` |
| `POST` | `/api/frascos` | Cria novo frasco | `Criar frascos` |
| `PUT` | `/api/frascos/{id:int}` | Atualiza frasco | `Editar frascos` |
| `DELETE` | `/api/frascos/{id:int}` | Remove frasco | `Apagar frascos` |

**Filtro:** Apenas frascos com `FormularioRepresentantesId == null` (separados dos vinculados a formulários).

---

### 17. `api/valvulas` - Válvulas (isoladas, sem formulário)
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/valvulas` | Lista válvulas não associadas a formulários | `Visualizar válvulas` |
| `GET` | `/api/valvulas/{id:int}` | Válvula específica (sem formulário) | `Visualizar válvulas` |
| `POST` | `/api/valvulas` | Cria nova válvula | `Criar válvulas` |
| `PUT` | `/api/valvulas/{id:int}` | Atualiza válvula | `Editar válvulas` |
| `DELETE` | `/api/valvulas/{id:int}` | Remove válvula | `Apagar válvulas` |

**Filtro:** Apenas válvulas com `FormularioRepresentantesId == null`.

---

### 18. `api/emails` - Emails do Sistema
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/emails` | Lista todos os emails | `Visualizar emails` |
| `GET` | `/api/emails/{id:int}` | Email específico | `Visualizar emails` |
| `POST` | `/api/emails` | Cria novo email | `Criar emails` |
| `PUT` | `/api/emails/{id:int}` | Atualiza email | `Editar emails` |
| `PATCH` | `/api/emails/{id:int}/status` | Alterna status Ativo/Inativo | `Editar emails` |
| `DELETE` | `/api/emails/{id:int}` | Remove email | `Apagar emails` |

**Validação:** O método `POST` valida e-mail, responsável e departamento inválido.

**Campo `Ativo`:** Controlado via `PATCH /status`.

---

### 19. `api/logs` - Logs de Auditoria
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/logs` | Lista logs de auditoria com filtros opcionais | `Visualizar logs` |
| `GET` | `/api/logs?entidade=X&usuarioId=1` | Filtra por entidade e/ou usuário | `Visualizar logs` |
| `DELETE` | `/api/logs/{id}` | Remove log de auditoria | `Apagar logs` |

**Filtros Opcionais via QueryString:**
- `?entidade=Perfil` (filtra pela coluna Entidade)
- `?usuarioId=1` (filtra pela coluna UsuarioId)

**Ordenação:** Padrão `DataHora` decrescente.

---

### 20. `api/perfil-permissoes` - Associações Perfil-Permissão
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/perfil-permissoes/perfil/{perfilId}` | Lista permissões de um perfil | `Visualizar permissoes` |
| `POST` | `/api/perfil-permissoes` | Cria associação perfil-permissão | `Criar permissoes` |
| `GET` | `/api/perfil-permissoes/{id}` | Retorna associação específica | `Visualizar permissoes` |
| `DELETE` | `/api/perfil-permissoes` | Remove associação (recebe DTO com PerfilId + PermissaoId) | `Apagar permissoes` |

**DTO:** `PerfilPermissaoDto`: `PerfilId`, `PermissaoId`.

**Operação:** Remove pela combinação (PerfilId + PermissaoId), não pelo ID interno direto.

---

### 21. `api/perfis` (views) - Views de Usuário
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/usuario-view` | Lista todas as associações usuário-view | `Visualizar perfilviews` |
| `GET` | `/api/usuario-view/me` | Lista views do usuário logado | Nenhuma (usando `User.GetId()`) |
| `POST` | `/api/usuario-view` | Cria associação usuário-view | `Criar usuarioviews` |
| `GET` | `/api/usuario-view/{id:int}` | Associação específica | `Visualizar perfilviews` |
| `DELETE` | `/api/usuario-view/{id:int}` | Remove associação | `Apagar usuarioviws` |

**Tabelas envolvidas:** `UsuarioView` (UsuarioId + ViewId).

**Endpoints "Me":** `GET /api/usuario-view/me` retorna nomes das views do usuário autenticado.

---

### 22. `api/servicos` - Ordens de Serviço / Serviços
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/servicos` | Lista todos os serviços | `Visualizar servicos` |
| `GET` | `/api/servicos/{id}` | Serviço específico | `Visualizar servicos` |
| `POST` | `/api/servicos` | Cria novo serviço (OS - Ordem de Serviço) | `Criar servico` |
| `PUT` | `/api/servicos/{id}` | Atualiza serviço | `Autorizar ou Negar OS` |
| `PATCH` | `/api/servicos/{id}/status` | Atualiza apenas status do serviço | `Autorizar ou Negar OS` |
| `DELETE` | `/api/servicos/{id}` | Remove serviço | (Sem permissão explícita, mas padrão) |

**DTOs Complexos:**
- `OrdemServicoFreteDto`: Contém dados de cliente, carga, rota, transporte, fiscal/pagamento
- `AtualizarStatusDto`: `Status`

**Campos Principais (POST):**
- `Titulo`, `Email`, `Setor`, `Categoria`, `Prioridade`
- Dados do cliente: `Nome`, `Documento`, `Telefone`, `Contato`
- Dados da carga: `Descricao`, `PesoBruto`, `Volume`, `QtdVolumes`, `ValorMercadoria`, `NaturezaCarga`
- Rota: `EnderecoColeta`, `EnderecoEntrega`, `DataColeta`, `DataEntrega`
- Transporte: `PlacaVeiculo`, `TipoVeiculo`, `MotoristaNome`, `MotoristaTelefone`
- Fiscal: `NumeroNfe`, `NumeroCte`
- Valores: `ValorFrete`, `FormaPagamento`
- `Descricao` livre
- `SolicitanteId` = User.GetId() (automático)
- `Status` inicial = "Pendente"
- `DataAbertura` = DateTime.UtcNow (automático)

---

### 23. `api/views` - Views do Sistema
| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `GET` | `/api/views` | Lista todas as views do sistema | `Visualizar views` |

**Simples listagem** sem CRUD completo (apenas GET).

---

### 24. `api/suporte-ti` - Solicitações de Suporte (Ajuda de Acesso)

| Método | Endpoint | Descrição | Permissão |
|--------|----------|-----------|-----------|
| `POST` | `/api/suporte-ti` | Cria nova solicitação de ajuda de acesso (público - sem login) | Nenhuma (`[AllowAnonymous]`) |
| `GET` | `/api/suporte-ti` | Lista todas as solicitações de suporte | `Visualizar suporte ti` |
| `GET` | `/api/suporte-ti/{id:int}` | Retorna solicitação específica | `Visualizar suporte ti` |
| `PUT` | `/api/suporte-ti/{id:int}/responder` | Responde e altera status da solicitação | `Responder suporte ti` |
| `PATCH` | `/api/suporte-ti/{id:int}/status` | Altera apenas o status da solicitação | `Editar suporte ti` |
| `DELETE` | `/api/suporte-ti/{id:int}` | Remove solicitação | `Apagar suporte ti` |

**Fluxo de uso:**
1. Usuário sem login (esqueceu senha/conta bloqueada) acessa a página pública "Ajuda de Acesso"
2. Preenche: Nome, E-mail, Telefone (opcional), Tipo de problema, Descrição
3. Envia via `POST /api/suporte-ti` — não requer autenticação nem usuário cadastrado
4. Equipe de TI visualiza via `GET /api/suporte-ti` e responde via `PUT /responder` ou `PATCH /status`

**DTOs:**
- `SuporteTiCriacaoDto`: `Nome`, `Email`, `Telefone` (opcional), `TipoProblema` (EsqueceuSenha, ContaBloqueada, NaoConsegueLogar, RedefinirAcesso, Outro), `Descricao`
- `SuporteTiResponse`: `Id`, `Nome`, `Email`, `Telefone`, `TipoProblema`, `TipoProblemaNome`, `Descricao`, `Status`, `DataCriacao`, `DataAtualizacao`, `Resposta`, `RespondidoPorId`, `RespondidoPorNome`, `DataResposta`, `Usuario` (opcional)
- `SuporteTiResponderDto`: `Resposta`, `Status`
- `SuporteTiStatusDto`: `Status`

**Observação:** O campo `idUsuario` é opcional (nullable). Quando o usuário não está logado ou não lembra suas credenciais, o campo fica `null`.

---

## Padrão de Autorização Resumo

| Ação | Permissão Padrão |
|------|------------------|
| Listar (GET index) | `Visualizar [recurso]` |
| Ver individual (GET id) | `Visualizar [recurso]` |
| Criar (POST) | `Criar [recurso]` |
| Atualizar (PUT/PATCH) | `Editar [recurso]` |
| Excluir (DELETE) | `Apagar [recurso]` |
| Roles especiais: | |
| - Admin para deletes críticos | `Apagar [recurso]` + Role `Administrador` |
- `AllowAnonymous` para: `POST /api/acessos`, `GET /api/veiculos`, `POST /api/login-cad/login`, `POST /api/suporte-ti`

## Padrão de URLs
- `GET /api/{controller}` - Listagem
- `GET /api/{controller}/{id}` - Individual
- `POST /api/{controller}` - Criar
- `PUT /api/{controller}/{id}` - Atualizar
- `DELETE /api/{controller}/{id}` - Excluir
- `PATCH /api/{controller}/{id}/status` - Atualizar status (quando aplicável)

## Tratamento de Erros Padrão

| Código | Significado | Exemplo |
|--------|-------------|---------|
| `400` | Bad Request | Dados inválidos, arquivo errado |
| `401` | Unauthorized | Token expirado, sem login |
| `403` | Forbidden | Sem permissão específica |
| `404` | Not Found | Recurso inexistente |
| `409` | Conflict | E-mail duplicado, registro já existe |
| `500` | Internal Server | Erro inesperado no servidor |

**Formato padrão de erro:**
```json
{
  "error": "Descrição do erro"
}
```

Alguns controllers retornam estruturas enriquecidas (ex: `ChamadosComprasController` com `Antes/Depois` em logs, ou validações específicas por negócio).

## Versionamento
- Versão atual: `v1.0`
- Utiliza semantic versioning
- Quebras de compatibilidade apenas em versões major

## Próximos Passos
Para integração com seu projeto:
1. **Autenticação:** Obter token via `POST /api/login-cad/login`
2. **Permissões:** Verificar `User.TemPermissao("Nome")` antes de operations
3. **Endpoints principais:** Usar `api/usuarios`, `api/chamados`, `api/chamadoscompras`, `api/acessos`, `api/suporte-ti`
4. **Uploads:** `POST /api/chamadoscompras/{id}/upload` para arquivos XLS/XLSX
5. **Relacionamentos:** Observar navegação via `Include()` nas respostas (ex: `Usuario`, `Departamento`, `Valvulas`, `Frascos`)