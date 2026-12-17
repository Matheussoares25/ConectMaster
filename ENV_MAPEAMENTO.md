# Mapeamento de Variáveis de Ambiente - ConectMaster

> Documentação das variáveis de ambiente utilizadas pelo front-end React do sistema ConectMaster (Vite).

---

## ⚠️ Regra do Vite

O Vite **só expõe** variáveis de ambiente para o front-end se elas começarem com o prefixo **`VITE_`**. Variáveis sem esse prefixo não são injetadas em `import.meta.env` e ficam `undefined` no navegador.

| Formato | Disponível em `import.meta.env`? |
|---------|----------------------------------|
| `VITE_API_URL=...` | ✅ Sim |
| `VITE_DOMAIN_EMAIL=...` | ✅ Sim |
| `API_URL=...` | ❌ Não |
| `DOMAIN_EMAIL=...` | ❌ Não |

---

## 📋 Variáveis de Ambiente

| Variável | Ambiente | Valor de exemplo | Descrição |
|----------|----------|------------------|-----------|
| `VITE_API_URL` | Desenvolvimento / Produção | `https://localhost:7029/api` | URL base da API back-end (usada pelos services `AuthPoint` e `EndPoint`). |
| `VITE_DOMAIN_EMAIL` | Desenvolvimento / Produção | `masterpumps.com` | Domínio de e-mail permitido para validação de formulários (ex: tela de solicitação de suporte). |

---

## 📁 Onde configurar

### Desenvolvimento
Arquivo: `.env.development`
```env
VITE_API_URL=https://localhost:7029/api
VITE_DOMAIN_EMAIL=masterpumps.com
```

### Produção
Arquivo: `.env.production`
```env
VITE_API_URL=https://api.seudominio.com/api
VITE_DOMAIN_EMAIL=masterpumps.com
```

---

## 💻 Como usar no código

### Leitura da variável
```javascript
const apiUrl = import.meta.env.VITE_API_URL;
const domainEmail = import.meta.env.VITE_DOMAIN_EMAIL;
```

### Exemplo prático — validação de e-mail por domínio
```javascript
const DomainEmail = import.meta.env.VITE_DOMAIN_EMAIL;

if (!DomainEmail) {
  throw new Error("Variável de ambiente VITE_DOMAIN_EMAIL não configurada.");
}

const escapedDomain = DomainEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const padraoEmail = new RegExp(`^[^\\s@]+@${escapedDomain}$`, "i");

// Uso
const valido = padraoEmail.test("contato@masterpumps.com"); // true
```

---

## 🔄 Reiniciar servidor

As variáveis de ambiente do Vite são lidas **quando o servidor inicia**. Após alterar qualquer arquivo `.env`, reinicie o servidor de desenvolvimento:

```bash
# Para o servidor (Ctrl+C) e inicie novamente
npm run dev
```

---

## 🛡️ Segurança

- Não armazene senhas, tokens ou chaves secretas em variáveis `VITE_*` — elas são expostas ao cliente (navegador).
- Variáveis sensíveis devem permanecer apenas no back-end.

---

