# 🛍️ Vitrine — e-commerce full-stack com foco em MongoDB avançado

Projeto de portfólio que demonstra **modelagem e recursos avançados do MongoDB** em um
e-commerce real: schema flexível por categoria, decisão consciente de *embedding* vs
*referencing*, aggregation pipelines, índices justificados e **transação multi-documento**
no checkout.

![Catálogo da Vitrine](docs/catalogo.png)

<details>
<summary>Mais telas</summary>

![Página de produto com atributos flexíveis por categoria](docs/produto.png)

</details>

## Stack

| Camada    | Tecnologias |
|-----------|-------------|
| Back-end  | Node.js, Express, TypeScript, Mongoose |
| Front-end | React, Vite, TypeScript, Tailwind CSS |
| Banco     | MongoDB (Atlas) |
| Auth      | JWT + bcrypt |
| Docs      | Swagger / OpenAPI (`/api-docs`) |
| Testes    | Vitest + mongodb-memory-server (replica set) |

## Estrutura do repositório

```
e-commerce/
├── backend/    # API Express + Mongoose
│   └── src/
│       ├── config/       # env, conexão (db.ts), swagger
│       ├── models/       # Usuario, Produto, Carrinho, Pedido
│       ├── controllers/  # handlers HTTP
│       ├── services/     # checkout (transação), analytics (aggregations)
│       ├── routes/       # rotas + anotações OpenAPI
│       ├── middleware/    # auth, isAdmin, validate, errorHandler
│       ├── utils/        # buildProductFilter (filtros dinâmicos), jwt
│       ├── seed/         # dados de exemplo
│       └── tests/        # checkout, analytics e fluxo HTTP end-to-end
└── frontend/   # SPA React
    └── src/
        ├── api/        # cliente axios + endpoints + tipos
        ├── context/    # AuthContext, CartContext
        ├── components/ # Navbar, ProductCard, Filtros, ProtectedRoute
        └── pages/      # Catalogo, Produto, Carrinho, Checkout, Login, Registro, Admin, MeusPedidos
```

## Diagrama das coleções

```mermaid
erDiagram
    USUARIO ||--o| CARRINHO : possui
    USUARIO ||--o{ PEDIDO : faz
    CARRINHO }o--o{ PRODUTO : "referencia (preço atual)"
    PEDIDO   }o--o{ PRODUTO : "snapshot (preço congelado)"

    USUARIO {
        ObjectId _id
        string nome
        string email "único (índice)"
        string senhaHash "select:false"
        string role "admin | cliente"
    }
    PRODUTO {
        ObjectId _id
        string nome "índice de texto"
        string descricao "índice de texto"
        number preco "índice composto (categoria,preco)"
        number estoque
        string categoria "índice composto"
        Mixed  atributos "subdocumento FLEXÍVEL"
    }
    CARRINHO {
        ObjectId usuario "ref Usuario (único)"
        array    itens "[{ produto: ref, quantidade }]"
    }
    PEDIDO {
        ObjectId usuario "ref Usuario"
        array    itens "[{ produtoId, nome, preco, quantidade, subtotal }] (snapshot)"
        number   total
        string   status
        date     createdAt
    }
```

## 🧠 Por que modelei assim (embedding vs referencing)

A decisão central de design do MongoDB é **quando copiar dados (embedding) e quando
apontar para eles (referencing)**. Aqui cada coleção escolhe deliberadamente:

### `Produto.atributos` → subdocumento **flexível** (`Schema.Types.Mixed`)
Cada categoria precisa de campos diferentes — roupa tem `cor/tamanho/material`,
eletrônico tem `processador/ram/polegadas`. Em vez de criar dezenas de colunas
esparsas (como seria num banco relacional) ou uma tabela de EAV, o documento guarda
um objeto livre. **É o ponto forte do modelo de documentos**: o schema acompanha o
dado, sem migrações ao adicionar um novo tipo de produto.

```jsonc
// roupa
{ "atributos": { "cor": "azul", "tamanho": "M", "material": "algodão" } }
// eletrônico
{ "atributos": { "processador": "i7", "ram": "16GB", "polegadas": 14 } }
```

### `Carrinho` → **REFERENCIA** os produtos
O carrinho guarda apenas `{ produto: ObjectId, quantidade }`. Nada do produto é
copiado. **Motivo:** o carrinho deve sempre refletir o **preço atual**. Se o admin
mudar o preço, a próxima leitura (via `populate`) já mostra o valor novo. Copiar
o preço aqui criaria inconsistência (carrinho “congelado” com preço velho).

### `Pedido` → **EMBUTE** um snapshot dos itens
O pedido copia `nome` e `preco` no momento da compra dentro de cada item. **Motivo:**
o histórico precisa ser **imutável**. Se amanhã o preço subir, ou o produto for
excluído, o pedido antigo deve continuar mostrando exatamente o que o cliente pagou.
Guardamos `produtoId` apenas como rastro para relatórios (`$lookup`), nunca para
recalcular o valor.

> Resumo: **referencing** quando o dado deve permanecer “vivo” (carrinho);
> **embedding** quando o dado deve ser “fotografado” no tempo (pedido).

## 📑 Índices justificados

Definidos em [`backend/src/models/Produto.ts`](backend/src/models/Produto.ts) e `Usuario.ts`:

| Índice | Coleção | Por quê |
|--------|---------|---------|
| `{ nome: 'text', descricao: 'text' }` (pesos 5/1) | Produto | Habilita **busca textual** (`$text`) com stemming. O peso maior no `nome` prioriza acertos no título. |
| `{ categoria: 1, preco: 1 }` | Produto | A tela de catálogo **filtra por categoria e ordena/filtra por preço**. O prefixo `categoria` restringe os documentos e já os entrega ordenados por `preco`, evitando *collection scan* e *sort* em memória. |
| `{ email: 1 }` único | Usuario | Garante 1 conta por email e acelera o login. |

Para confirmar o uso do índice: `db.produtos.find({ categoria: 'roupa', preco: { $lte: 200 } }).explain('executionStats')` → estágio `IXSCAN`.

## 🔢 Aggregation pipelines

Em [`backend/src/services/analytics.ts`](backend/src/services/analytics.ts) (rotas admin `/api/analytics/*`):

- **Mais vendidos por categoria** — `$unwind` nos itens → `$group` por produto →
  `$lookup` na coleção `produtos` para obter a categoria → reagrupa e fatia o top N.
- **Ticket médio por mês** — `$group` por `$year`/`$month` de `createdAt` com `$avg`.
- **Receita por período** — `$match` por faixa de datas + `$group` somando o total.

## 🔒 Transação multi-documento (checkout)

Em [`backend/src/services/checkout.ts`](backend/src/services/checkout.ts). O checkout
usa `session.withTransaction()` para, de forma **atômica**:

1. validar e **decrementar o estoque** de cada produto (com guarda `estoque >= qtd`);
2. **criar o pedido** com o snapshot dos itens;
3. **esvaziar o carrinho**.

Se qualquer passo falhar (ex.: estoque insuficiente), a transação faz **rollback** —
nenhum estoque fica decrementado “pela metade” e nenhum pedido inconsistente é criado.

> ⚠️ Transações exigem **replica set**. O MongoDB Atlas já fornece isso por padrão.
> Para rodar localmente, suba o Mongo como replica set (ou use o Atlas direto).

---

## 🚀 Como executar

### Pré-requisitos
- Node.js 18+
- Uma string de conexão do MongoDB **Atlas** (ou um Mongo local em replica set)

### 1. Back-end
```bash
cd backend
cp .env.example .env        # preencha MONGODB_URI e JWT_SECRET
npm install
npm run seed                # popula produtos/usuários de exemplo
npm run dev                 # API em http://localhost:4000
```

Variáveis (`backend/.env`):
```
PORT=4000
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/ecommerce
JWT_SECRET=um-segredo-bem-grande
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

Usuários do seed:
- `admin@loja.com` / `senha123` (admin)
- `cliente@loja.com` / `senha123` (cliente)

### 2. Front-end
```bash
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:4000/api
npm install
npm run dev                 # SPA em http://localhost:5173
```

### 3. Documentação da API (Swagger)
Com o back-end no ar: **http://localhost:4000/api-docs**
(JSON cru em `/api-docs.json`). Autentique-se com o botão *Authorize* usando o token JWT
retornado no login.

### 4. Testes
```bash
cd backend
npm test     # checkout (transação/rollback), analytics e fluxo HTTP end-to-end
```
Os testes sobem um MongoDB em memória como replica set — não precisam do Atlas.

## Funcionalidades

- ✅ CRUD de produtos (apenas admin) com atributos flexíveis
- ✅ Registro/login com JWT e rotas protegidas (primeiro usuário vira admin)
- ✅ Catálogo com filtros dinâmicos (categoria, faixa de preço, atributos) e busca textual
- ✅ Carrinho (referencing) e checkout atômico (transação)
- ✅ Painel admin com CRUD e relatórios (aggregations)
- ✅ Documentação Swagger
