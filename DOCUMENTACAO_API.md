# Documentação da API — DNCommerce

**Versão:** 1.0.0 | **Autor:** RID164504 | **Desafio:** 06 — DNC School

---

## 1. Visão Geral

A **DNCommerce API** é um sistema de gerenciamento de estoque e pedidos desenvolvido para uma loja de beleza online. Construída com **Node.js** e **Express**, a API oferece operações CRUD completas sobre cinco entidades relacionais: clientes, produtos, estoque, vendas e pedidos.

A arquitetura segue o padrão **REST** (Representational State Transfer), utilizando os métodos HTTP `GET`, `POST`, `PUT`, `PATCH` e `DELETE` para manipulação dos recursos. Todas as respostas são retornadas no formato **JSON** com códigos de status HTTP semânticos.

> **Base URL:** `http://localhost:3001`
>
> **Documentação interativa (Swagger):** `http://localhost:3001/api-docs`

---

## 2. Diagrama Entidade-Relacionamento

O modelo de dados foi projetado com cinco entidades principais cujos relacionamentos refletem o fluxo operacional de uma loja online. Um cliente realiza vendas, cada venda contém múltiplos pedidos (itens), cada pedido referencia um produto do catálogo, e cada produto possui um registro de controle de estoque.

![Diagrama ER — DNCommerce](https://files.manuscdn.com/user_upload_by_module/session_file/310519663222529103/qcGXdZTsPpNysEMD.png)

### 2.1 Relacionamentos entre Entidades

| Entidade A | Cardinalidade | Entidade B | Chave Estrangeira | Descrição |
|------------|:-------------:|------------|-------------------|-----------|
| `clientes` | 1 : N | `vendas` | `vendas.id_cliente` | Um cliente pode realizar múltiplas vendas |
| `vendas` | 1 : N | `pedidos` | `pedidos.id_venda` | Uma venda contém um ou mais itens (pedidos) |
| `produtos` | 1 : N | `pedidos` | `pedidos.id_produto` | Um produto pode aparecer em vários pedidos |
| `produtos` | 1 : 1 | `estoque` | `estoque.id_produto` | Cada produto possui exatamente um registro de estoque |

---

## 3. Estrutura das Entidades

### 3.1 Clientes

A entidade `clientes` armazena as informações cadastrais dos consumidores da loja. O campo `email_cliente` possui validação de unicidade para evitar duplicidade de cadastros.

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id_cliente` | integer | Auto | Identificador único (auto-incremento) |
| `nome_cliente` | string | Sim | Nome completo do cliente |
| `email_cliente` | string | Sim | E-mail do cliente (único) |
| `telefone_cliente` | string | Nao | Telefone de contato |
| `endereco_cliente` | string | Nao | Endereco completo |
| `data_cadastro` | datetime | Auto | Data e hora do cadastro |

### 3.2 Produtos

A entidade `produtos` representa o catalogo de itens de beleza disponíveis para venda. Ao cadastrar um produto, um registro de estoque e criado automaticamente.

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id_produto` | integer | Auto | Identificador único (auto-incremento) |
| `nome_produto` | string | Sim | Nome do produto |
| `descricao_produto` | string | Nao | Descrição detalhada do produto |
| `preco_produto` | number | Sim | Preco unitário (deve ser positivo) |
| `categoria_produto` | string | Nao | Categoria (Skincare, Maquiagem, Cabelos, Perfumaria, Geral) |
| `data_cadastro` | datetime | Auto | Data e hora do cadastro |

### 3.3 Estoque

A entidade `estoque` controla a quantidade disponível de cada produto. Inclui um campo de quantidade mínima que, quando atingido, gera um alerta de estoque baixo nas respostas da API.

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id_estoque` | integer | Auto | Identificador único (auto-incremento) |
| `id_produto` | integer | FK | Referência ao produto associado |
| `quantidade_disponivel` | integer | Sim | Quantidade em estoque (>= 0) |
| `quantidade_minima` | integer | Nao | Limite mínimo para alerta (padrão: 10) |
| `ultima_atualizacao` | datetime | Auto | Última modificação do registro |

### 3.4 Vendas

A entidade `vendas` registra cada transação comercial. O `valor_total` e calculado automaticamente com base nos itens do pedido, e o estoque e debitado no momento da criação.

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id_venda` | integer | Auto | Identificador único (auto-incremento) |
| `id_cliente` | integer | FK / Sim | Referência ao cliente comprador |
| `valor_total` | number | Auto | Soma dos subtotais dos pedidos |
| `status_venda` | string | Auto | Status: `pendente`, `concluida` ou `cancelada` |
| `forma_pagamento` | string | Sim | Forma de pagamento utilizada |
| `data_venda` | datetime | Auto | Data e hora da venda |

### 3.5 Pedidos

A entidade `pedidos` representa os itens individuais de cada venda. Cada pedido vincula um produto a uma venda com a quantidade solicitada e o subtotal calculado.

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id_pedido` | integer | Auto | Identificador único (auto-incremento) |
| `id_venda` | integer | FK | Referência à venda associada |
| `id_produto` | integer | FK | Referência ao produto comprado |
| `quantidade_pedido` | integer | Sim | Quantidade de unidades |
| `preco_unitario` | number | Auto | Preço do produto no momento da venda |
| `subtotal` | number | Auto | `preco_unitario` x `quantidade_pedido` |

---

## 4. Endpoints da API

### 4.1 Rota Raiz

**`GET /`** — Retorna informações gerais da API e a lista de endpoints disponíveis.

**Resposta (200):**

```json
{
  "sistema": "DNCommerce API",
  "versao": "1.0.0",
  "descricao": "Sistema de gerenciamento de estoque e pedidos para loja de beleza",
  "documentacao": "http://localhost:3001/api-docs",
  "endpoints": {
    "clientes": "http://localhost:3001/clientes",
    "produtos": "http://localhost:3001/produtos",
    "estoque": "http://localhost:3001/estoque",
    "vendas": "http://localhost:3001/vendas",
    "pedidos": "http://localhost:3001/pedidos"
  }
}
```

---

### 4.2 Clientes

#### `GET /clientes` — Listar todos os clientes

Retorna a lista completa de clientes cadastrados no sistema.

**Resposta (200):**

```json
[
  {
    "id_cliente": 1,
    "nome_cliente": "Ana Paula Silva",
    "email_cliente": "ana.silva@email.com",
    "telefone_cliente": "(11) 98765-4321",
    "endereco_cliente": "Rua das Flores, 123 - São Paulo/SP",
    "data_cadastro": "2024-01-10T10:00:00.000Z"
  }
]
```

---

#### `GET /clientes/:id` — Buscar cliente por ID

Retorna os dados de um cliente específico com base no `id_cliente` informado na URL.

**Parâmetros de rota:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|:-----------:|-----------|
| `id` | integer | Sim | ID do cliente |

**Resposta (200):**

```json
{
  "id_cliente": 1,
  "nome_cliente": "Ana Paula Silva",
  "email_cliente": "ana.silva@email.com",
  "telefone_cliente": "(11) 98765-4321",
  "endereco_cliente": "Rua das Flores, 123 - São Paulo/SP",
  "data_cadastro": "2024-01-10T10:00:00.000Z"
}
```

**Resposta (404):**

```json
{ "mensagem": "Cliente não encontrado" }
```

---

#### `POST /clientes` — Cadastrar novo cliente

Cria um novo registro de cliente. O campo `email_cliente` deve ser único no sistema.

**Request Body:**

```json
{
  "nome_cliente": "Daniela Ferreira",
  "email_cliente": "daniela@email.com",
  "telefone_cliente": "(11) 91234-5678",
  "endereco_cliente": "Rua Augusta, 100 - São Paulo/SP"
}
```

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `nome_cliente` | string | Sim | Nome completo |
| `email_cliente` | string | Sim | E-mail (único) |
| `telefone_cliente` | string | Nao | Telefone de contato |
| `endereco_cliente` | string | Nao | Endereço completo |

**Resposta (201):**

```json
{
  "mensagem": "Cliente cadastrado com sucesso",
  "cliente": {
    "id_cliente": 4,
    "nome_cliente": "Daniela Ferreira",
    "email_cliente": "daniela@email.com",
    "telefone_cliente": "(11) 91234-5678",
    "endereco_cliente": "Rua Augusta, 100 - São Paulo/SP",
    "data_cadastro": "2026-03-14T16:00:00.000Z"
  }
}
```

**Resposta (400) — campos obrigatórios ausentes:**

```json
{ "mensagem": "nome_cliente e email_cliente são obrigatórios" }
```

**Resposta (400) — e-mail duplicado:**

```json
{ "mensagem": "E-mail já cadastrado" }
```

---

#### `PUT /clientes/:id` — Atualizar cliente

Atualiza os dados de um cliente existente. Apenas os campos enviados no body serão alterados; o `id_cliente` é preservado.

**Parâmetros de rota:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|:-----------:|-----------|
| `id` | integer | Sim | ID do cliente |

**Request Body (parcial ou completo):**

```json
{
  "telefone_cliente": "(11) 99999-0000",
  "endereco_cliente": "Av. Paulista, 1000 - São Paulo/SP"
}
```

**Resposta (200):**

```json
{
  "mensagem": "Cliente atualizado com sucesso",
  "cliente": { ... }
}
```

**Resposta (404):**

```json
{ "mensagem": "Cliente não encontrado" }
```

---

#### `DELETE /clientes/:id` — Remover cliente

Remove permanentemente um cliente do sistema.

**Parâmetros de rota:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|:-----------:|-----------|
| `id` | integer | Sim | ID do cliente |

**Resposta (200):**

```json
{ "mensagem": "Cliente removido com sucesso" }
```

**Resposta (404):**

```json
{ "mensagem": "Cliente não encontrado" }
```

---

### 4.3 Produtos

#### `GET /produtos` — Listar todos os produtos

Retorna a lista completa de produtos. Aceita filtro opcional por categoria via query string.

**Query Parameters:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|:-----------:|-----------|
| `categoria` | string | Nao | Filtrar por categoria (case-insensitive) |

**Exemplo de uso com filtro:** `GET /produtos?categoria=Skincare`

**Resposta (200):**

```json
[
  {
    "id_produto": 1,
    "nome_produto": "Sérum Vitamina C",
    "descricao_produto": "Sérum facial com vitamina C para iluminar e uniformizar o tom da pele",
    "preco_produto": 89.90,
    "categoria_produto": "Skincare",
    "data_cadastro": "2024-01-05T08:00:00.000Z"
  }
]
```

---

#### `GET /produtos/:id` — Buscar produto por ID

Retorna os dados de um produto específico, incluindo as informações de estoque associadas.

**Parâmetros de rota:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|:-----------:|-----------|
| `id` | integer | Sim | ID do produto |

**Resposta (200):**

```json
{
  "id_produto": 1,
  "nome_produto": "Sérum Vitamina C",
  "descricao_produto": "Sérum facial com vitamina C para iluminar e uniformizar o tom da pele",
  "preco_produto": 89.90,
  "categoria_produto": "Skincare",
  "data_cadastro": "2024-01-05T08:00:00.000Z",
  "estoque": {
    "id_estoque": 1,
    "id_produto": 1,
    "quantidade_disponivel": 50,
    "quantidade_minima": 10,
    "ultima_atualizacao": "2026-03-14T16:00:00.000Z"
  }
}
```

**Resposta (404):**

```json
{ "mensagem": "Produto não encontrado" }
```

---

#### `POST /produtos` — Cadastrar novo produto

Cria um novo produto e gera automaticamente um registro de estoque associado. O campo `quantidade_inicial` define a quantidade inicial no estoque (padrão: 0).

**Request Body:**

```json
{
  "nome_produto": "Hidratante Corporal",
  "descricao_produto": "Hidratante com manteiga de karité para pele seca",
  "preco_produto": 59.90,
  "categoria_produto": "Skincare",
  "quantidade_inicial": 40
}
```

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `nome_produto` | string | Sim | Nome do produto |
| `descricao_produto` | string | Nao | Descrição detalhada |
| `preco_produto` | number | Sim | Preço unitário (> 0) |
| `categoria_produto` | string | Nao | Categoria (padrão: "Geral") |
| `quantidade_inicial` | integer | Nao | Quantidade inicial no estoque (padrão: 0) |

**Resposta (201):**

```json
{
  "mensagem": "Produto cadastrado com sucesso",
  "produto": {
    "id_produto": 5,
    "nome_produto": "Hidratante Corporal",
    "descricao_produto": "Hidratante com manteiga de karité para pele seca",
    "preco_produto": 59.90,
    "categoria_produto": "Skincare",
    "data_cadastro": "2026-03-14T16:00:00.000Z"
  },
  "estoque": {
    "id_estoque": 5,
    "id_produto": 5,
    "quantidade_disponivel": 40,
    "quantidade_minima": 10,
    "ultima_atualizacao": "2026-03-14T16:00:00.000Z"
  }
}
```

**Resposta (400) — campos obrigatórios:**

```json
{ "mensagem": "nome_produto e preco_produto são obrigatórios" }
```

**Resposta (400) — preço inválido:**

```json
{ "mensagem": "preco_produto deve ser um número positivo" }
```

---

#### `PUT /produtos/:id` — Atualizar produto

Atualiza os dados de um produto existente. O `id_produto` é preservado independentemente do body enviado.

**Request Body (parcial ou completo):**

```json
{
  "preco_produto": 99.90,
  "descricao_produto": "Sérum facial premium com vitamina C concentrada"
}
```

**Resposta (200):**

```json
{
  "mensagem": "Produto atualizado com sucesso",
  "produto": { ... }
}
```

---

#### `DELETE /produtos/:id` — Remover produto

Remove um produto e seu registro de estoque associado.

**Resposta (200):**

```json
{ "mensagem": "Produto removido com sucesso" }
```

---

### 4.4 Estoque

#### `GET /estoque` — Listar estoque completo

Retorna o estoque de todos os produtos, incluindo o nome do produto, a categoria e um campo booleano `alerta_estoque_baixo` que indica se a quantidade disponível está igual ou abaixo do limite mínimo configurado.

**Resposta (200):**

```json
[
  {
    "id_estoque": 1,
    "id_produto": 1,
    "quantidade_disponivel": 50,
    "quantidade_minima": 10,
    "ultima_atualizacao": "2026-03-14T16:00:00.000Z",
    "nome_produto": "Sérum Vitamina C",
    "categoria_produto": "Skincare",
    "alerta_estoque_baixo": false
  },
  {
    "id_estoque": 4,
    "id_produto": 4,
    "quantidade_disponivel": 5,
    "quantidade_minima": 5,
    "ultima_atualizacao": "2026-03-14T16:00:00.000Z",
    "nome_produto": "Perfume Floral 50ml",
    "categoria_produto": "Perfumaria",
    "alerta_estoque_baixo": true
  }
]
```

---

#### `GET /estoque/:id_produto` — Consultar estoque de um produto

Retorna o registro de estoque de um produto específico.

**Parâmetros de rota:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|:-----------:|-----------|
| `id_produto` | integer | Sim | ID do produto |

**Resposta (200):**

```json
{
  "id_estoque": 1,
  "id_produto": 1,
  "quantidade_disponivel": 50,
  "quantidade_minima": 10,
  "ultima_atualizacao": "2026-03-14T16:00:00.000Z",
  "nome_produto": "Sérum Vitamina C",
  "alerta_estoque_baixo": false
}
```

**Resposta (404):**

```json
{ "mensagem": "Produto não encontrado no estoque" }
```

---

#### `PUT /estoque/:id_produto` — Atualizar estoque

Atualiza a quantidade disponível e/ou o limite mínimo de estoque de um produto.

**Request Body:**

```json
{
  "quantidade_disponivel": 100,
  "quantidade_minima": 15
}
```

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `quantidade_disponivel` | integer | Sim | Nova quantidade em estoque (>= 0) |
| `quantidade_minima` | integer | Nao | Novo limite mínimo para alerta |

**Resposta (200):**

```json
{
  "mensagem": "Estoque atualizado com sucesso",
  "estoque": {
    "id_estoque": 1,
    "id_produto": 1,
    "quantidade_disponivel": 100,
    "quantidade_minima": 15,
    "ultima_atualizacao": "2026-03-14T16:00:00.000Z"
  }
}
```

**Resposta (400):**

```json
{ "mensagem": "quantidade_disponivel deve ser um número inteiro não negativo" }
```

---

### 4.5 Vendas

#### `GET /vendas` — Listar todas as vendas

Retorna a lista de vendas enriquecida com o nome do cliente e a quantidade total de itens. Aceita filtro opcional por status.

**Query Parameters:**

| Parâmetro | Tipo | Obrigatório | Valores aceitos |
|-----------|------|:-----------:|-----------------|
| `status` | string | Nao | `pendente`, `concluida`, `cancelada` |

**Exemplo de uso com filtro:** `GET /vendas?status=concluida`

**Resposta (200):**

```json
[
  {
    "id_venda": 1,
    "id_cliente": 1,
    "valor_total": 124.80,
    "status_venda": "concluida",
    "forma_pagamento": "cartao_credito",
    "data_venda": "2024-03-01T11:00:00.000Z",
    "nome_cliente": "Ana Paula Silva",
    "total_itens": 2
  }
]
```

---

#### `GET /vendas/:id` — Buscar venda por ID

Retorna os detalhes completos de uma venda, incluindo os dados do cliente e a lista de pedidos (itens) com os nomes dos produtos.

**Resposta (200):**

```json
{
  "id_venda": 1,
  "id_cliente": 1,
  "valor_total": 124.80,
  "status_venda": "concluida",
  "forma_pagamento": "cartao_credito",
  "data_venda": "2024-03-01T11:00:00.000Z",
  "cliente": {
    "id_cliente": 1,
    "nome_cliente": "Ana Paula Silva",
    "email_cliente": "ana.silva@email.com",
    "telefone_cliente": "(11) 98765-4321",
    "endereco_cliente": "Rua das Flores, 123 - São Paulo/SP",
    "data_cadastro": "2024-01-10T10:00:00.000Z"
  },
  "pedidos": [
    {
      "id_pedido": 1,
      "id_venda": 1,
      "id_produto": 1,
      "quantidade_pedido": 1,
      "preco_unitario": 89.90,
      "subtotal": 89.90,
      "nome_produto": "Sérum Vitamina C"
    },
    {
      "id_pedido": 2,
      "id_venda": 1,
      "id_produto": 2,
      "quantidade_pedido": 1,
      "preco_unitario": 34.90,
      "subtotal": 34.90,
      "nome_produto": "Batom Matte Rosé"
    }
  ]
}
```

---

#### `POST /vendas` — Registrar nova venda

Registra uma nova venda com múltiplos itens. A API realiza as seguintes operações automaticamente: valida a existência do cliente e dos produtos, verifica a disponibilidade no estoque, calcula o `valor_total` e o `subtotal` de cada item, debita as quantidades do estoque e cria os registros de pedidos.

**Request Body:**

```json
{
  "id_cliente": 1,
  "forma_pagamento": "pix",
  "itens": [
    { "id_produto": 1, "quantidade_pedido": 2 },
    { "id_produto": 2, "quantidade_pedido": 1 }
  ]
}
```

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id_cliente` | integer | Sim | ID do cliente comprador |
| `forma_pagamento` | string | Sim | `cartao_credito`, `cartao_debito`, `pix`, `boleto` ou `dinheiro` |
| `itens` | array | Sim | Lista de itens da venda (mínimo 1) |
| `itens[].id_produto` | integer | Sim | ID do produto |
| `itens[].quantidade_pedido` | integer | Sim | Quantidade desejada |

**Resposta (201):**

```json
{
  "mensagem": "Venda registrada com sucesso",
  "venda": {
    "id_venda": 3,
    "id_cliente": 1,
    "valor_total": 214.70,
    "status_venda": "concluida",
    "forma_pagamento": "pix",
    "data_venda": "2026-03-14T16:14:41.634Z"
  },
  "pedidos": [
    {
      "id_pedido": 4,
      "id_venda": 3,
      "id_produto": 1,
      "quantidade_pedido": 2,
      "preco_unitario": 89.90,
      "subtotal": 179.80,
      "nome_produto": "Sérum Vitamina C"
    },
    {
      "id_pedido": 5,
      "id_venda": 3,
      "id_produto": 2,
      "quantidade_pedido": 1,
      "preco_unitario": 34.90,
      "subtotal": 34.90,
      "nome_produto": "Batom Matte Rosé"
    }
  ]
}
```

**Resposta (400) — campos obrigatórios:**

```json
{ "mensagem": "id_cliente, forma_pagamento e itens são obrigatórios" }
```

**Resposta (400) — estoque insuficiente:**

```json
{ "mensagem": "Estoque insuficiente para \"Sérum Vitamina C\". Disponível: 3" }
```

**Resposta (404) — cliente não encontrado:**

```json
{ "mensagem": "Cliente não encontrado" }
```

**Resposta (404) — produto não encontrado:**

```json
{ "mensagem": "Produto ID 99 não encontrado" }
```

---

#### `PATCH /vendas/:id/status` — Atualizar status da venda

Altera o status de uma venda existente. Útil para marcar vendas como canceladas ou pendentes.

**Request Body:**

```json
{ "status_venda": "cancelada" }
```

| Campo | Tipo | Obrigatório | Valores aceitos |
|-------|------|:-----------:|-----------------|
| `status_venda` | string | Sim | `pendente`, `concluida`, `cancelada` |

**Resposta (200):**

```json
{
  "mensagem": "Status da venda atualizado",
  "venda": {
    "id_venda": 1,
    "id_cliente": 1,
    "valor_total": 124.80,
    "status_venda": "cancelada",
    "forma_pagamento": "cartao_credito",
    "data_venda": "2024-03-01T11:00:00.000Z"
  }
}
```

**Resposta (400):**

```json
{ "mensagem": "Status inválido. Use: pendente, concluida, cancelada" }
```

---

### 4.6 Pedidos

#### `GET /pedidos` — Listar todos os pedidos

Retorna a lista completa de pedidos (itens de vendas), enriquecida com o nome do produto e a data da venda associada.

**Resposta (200):**

```json
[
  {
    "id_pedido": 1,
    "id_venda": 1,
    "id_produto": 1,
    "quantidade_pedido": 1,
    "preco_unitario": 89.90,
    "subtotal": 89.90,
    "nome_produto": "Sérum Vitamina C",
    "data_venda": "2024-03-01T11:00:00.000Z"
  }
]
```

---

#### `GET /pedidos/:id` — Buscar pedido por ID

Retorna os detalhes de um pedido específico, incluindo os objetos completos do produto e da venda relacionados.

**Resposta (200):**

```json
{
  "id_pedido": 1,
  "id_venda": 1,
  "id_produto": 1,
  "quantidade_pedido": 1,
  "preco_unitario": 89.90,
  "subtotal": 89.90,
  "produto": {
    "id_produto": 1,
    "nome_produto": "Sérum Vitamina C",
    "descricao_produto": "Sérum facial com vitamina C para iluminar e uniformizar o tom da pele",
    "preco_produto": 89.90,
    "categoria_produto": "Skincare",
    "data_cadastro": "2024-01-05T08:00:00.000Z"
  },
  "venda": {
    "id_venda": 1,
    "id_cliente": 1,
    "valor_total": 124.80,
    "status_venda": "concluida",
    "forma_pagamento": "cartao_credito",
    "data_venda": "2024-03-01T11:00:00.000Z"
  }
}
```

**Resposta (404):**

```json
{ "mensagem": "Pedido não encontrado" }
```

---

## 5. Códigos de Status HTTP

A API utiliza os seguintes códigos de status HTTP para indicar o resultado de cada operação:

| Código | Status | Quando é retornado |
|:------:|--------|-------------------|
| `200` | OK | Operação de leitura, atualização ou exclusão realizada com sucesso |
| `201` | Created | Recurso criado com sucesso (POST) |
| `400` | Bad Request | Dados inválidos, campos obrigatórios ausentes, estoque insuficiente ou e-mail duplicado |
| `404` | Not Found | Recurso não encontrado com o ID informado |
| `500` | Internal Server Error | Erro inesperado no servidor |

---

## 6. Resumo Completo de Endpoints

A tabela a seguir consolida todos os 16 endpoints disponíveis na API, organizados por entidade:

| Metodo | Rota | Descrição | Auth |
|--------|------|-----------|:----:|
| `GET` | `/` | Informações gerais da API | Nao |
| `GET` | `/clientes` | Listar todos os clientes | Nao |
| `GET` | `/clientes/:id` | Buscar cliente por ID | Nao |
| `POST` | `/clientes` | Cadastrar novo cliente | Nao |
| `PUT` | `/clientes/:id` | Atualizar cliente | Nao |
| `DELETE` | `/clientes/:id` | Remover cliente | Nao |
| `GET` | `/produtos` | Listar produtos (filtro por categoria) | Nao |
| `GET` | `/produtos/:id` | Buscar produto por ID (com estoque) | Nao |
| `POST` | `/produtos` | Cadastrar produto (cria estoque) | Nao |
| `PUT` | `/produtos/:id` | Atualizar produto | Nao |
| `DELETE` | `/produtos/:id` | Remover produto e estoque | Nao |
| `GET` | `/estoque` | Listar estoque completo | Nao |
| `GET` | `/estoque/:id_produto` | Consultar estoque de um produto | Nao |
| `PUT` | `/estoque/:id_produto` | Atualizar quantidade em estoque | Nao |
| `GET` | `/vendas` | Listar vendas (filtro por status) | Nao |
| `GET` | `/vendas/:id` | Buscar venda com pedidos detalhados | Nao |
| `POST` | `/vendas` | Registrar nova venda | Nao |
| `PATCH` | `/vendas/:id/status` | Atualizar status da venda | Nao |
| `GET` | `/pedidos` | Listar todos os pedidos | Nao |
| `GET` | `/pedidos/:id` | Buscar pedido por ID | Nao |

---

## 7. Tecnologias Utilizadas

| Tecnologia | Versão | Finalidade |
|------------|--------|------------|
| Node.js | >= 18 | Runtime JavaScript server-side |
| Express | 4.x | Framework web para construção da API REST |
| CORS | 2.x | Middleware para Cross-Origin Resource Sharing |
| Swagger UI Express | 5.x | Interface visual interativa para documentação |
| swagger-jsdoc | 6.x | Geração automática de especificação OpenAPI a partir de JSDoc |

---

## 8. Instalação e Execução

```bash
# Clonar o repositório
git clone https://github.com/FHPBeto/RID164504_Desafio06.git
cd RID164504_Desafio06

# Instalar dependências
npm install

# Iniciar o servidor
npm start
```

Após a inicialização, a API estará disponível em `http://localhost:3001` e a documentação interativa Swagger em `http://localhost:3001/api-docs`.

---

## 9. Dados Iniciais

A API é inicializada com dados de exemplo para facilitar os testes. Os dados são armazenados em memória e são resetados a cada reinicialização do servidor.

| Entidade | Quantidade | Exemplos |
|----------|:----------:|----------|
| Clientes | 3 | Ana Paula Silva, Beatriz Costa, Carla Mendes |
| Produtos | 4 | Sérum Vitamina C, Batom Matte Rosé, Shampoo Hidratante, Perfume Floral 50ml |
| Estoque | 4 | 50, 120, 80 e 30 unidades respectivamente |
| Vendas | 2 | Venda #1 (R$ 124,80) e Venda #2 (R$ 159,90) |
| Pedidos | 3 | 3 itens distribuídos entre as 2 vendas |

---

**Desenvolvido por RID164504 — Desafio 06, DNC School**
