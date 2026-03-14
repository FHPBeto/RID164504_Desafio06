# RID164504_Desafio06 — DNCommerce API

Sistema de gerenciamento de estoque e pedidos para a loja de beleza **DNCommerce**, desenvolvido com **Node.js** e **Express**. A API permite o cadastro de produtos, registro de vendas, controle de estoque e gerenciamento de clientes.

> **Aluno:** RID164504 | **Desafio:** 06 — DNC School

---

## Diagrama Entidade-Relacionamento (ER)

O modelo de dados foi projetado com cinco entidades principais, cujos relacionamentos refletem o fluxo real de uma loja online: um cliente realiza uma venda, que contém múltiplos pedidos, cada pedido referencia um produto, e cada produto possui um registro de estoque associado.

![Diagrama ER — DNCommerce](https://files.manuscdn.com/user_upload_by_module/session_file/310519663222529103/qcGXdZTsPpNysEMD.png)

### Relacionamentos

| Entidade A | Cardinalidade | Entidade B | Descrição |
|------------|---------------|------------|-----------|
| `CLIENTES` | 1 para N | `VENDAS` | Um cliente pode realizar várias vendas |
| `VENDAS` | 1 para N | `PEDIDOS` | Uma venda contém um ou mais pedidos |
| `PRODUTOS` | 1 para N | `PEDIDOS` | Um produto pode estar em vários pedidos |
| `PRODUTOS` | 1 para 1 | `ESTOQUE` | Cada produto possui um registro de estoque |

---

## Estrutura do Projeto

```
RID164504_Desafio06/
├── src/
│   ├── server.js          ← Servidor Express principal
│   ├── database.js        ← Banco de dados em memória com dados iniciais
│   └── routes/
│       ├── clientes.js    ← CRUD de clientes
│       ├── produtos.js    ← CRUD de produtos
│       ├── estoque.js     ← Controle de estoque
│       ├── vendas.js      ← Registro de vendas
│       └── pedidos.js     ← Consulta de pedidos
├── diagrama_er.mmd        ← Diagrama ER (formato Mermaid)
├── diagrama_er.png        ← Diagrama ER (imagem)
├── package.json
└── README.md
```

---

## Pré-requisitos

- **Node.js** v18 ou superior
- **npm** v8 ou superior

---

## Instalação e Execução

```bash
# 1. Clonar o repositório
git clone https://github.com/FHPBeto/RID164504_Desafio06.git
cd RID164504_Desafio06

# 2. Instalar dependências
npm install

# 3. Iniciar o servidor
npm start
```

A API estará disponível em: `http://localhost:3001`

Documentação Swagger interativa: `http://localhost:3001/api-docs`

---

## Rotas da API

### Produtos

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/produtos` | Lista todos os produtos (filtro por `?categoria=`) |
| `GET` | `/produtos/:id` | Busca produto por ID (inclui estoque) |
| `POST` | `/produtos` | Cadastra novo produto (cria estoque automaticamente) |
| `PUT` | `/produtos/:id` | Atualiza produto existente |
| `DELETE` | `/produtos/:id` | Remove produto e seu estoque |

**Exemplo — POST /produtos:**
```json
{
  "nome_produto": "Hidratante Corporal",
  "descricao_produto": "Hidratante com manteiga de karité",
  "preco_produto": 59.90,
  "categoria_produto": "Skincare",
  "quantidade_inicial": 40
}
```

### Clientes

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/clientes` | Lista todos os clientes |
| `GET` | `/clientes/:id` | Busca cliente por ID |
| `POST` | `/clientes` | Cadastra novo cliente |
| `PUT` | `/clientes/:id` | Atualiza cliente existente |
| `DELETE` | `/clientes/:id` | Remove cliente |

**Exemplo — POST /clientes:**
```json
{
  "nome_cliente": "Ana Paula Silva",
  "email_cliente": "ana@email.com",
  "telefone_cliente": "(11) 98765-4321",
  "endereco_cliente": "Rua das Flores, 123 - São Paulo/SP"
}
```

### Vendas

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/vendas` | Lista todas as vendas (filtro por `?status=`) |
| `GET` | `/vendas/:id` | Busca venda por ID com pedidos detalhados |
| `POST` | `/vendas` | Registra nova venda (debita estoque automaticamente) |
| `PATCH` | `/vendas/:id/status` | Atualiza status da venda |

**Exemplo — POST /vendas:**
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

### Estoque

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/estoque` | Lista estoque de todos os produtos (com alerta de estoque baixo) |
| `GET` | `/estoque/:id_produto` | Consulta estoque de um produto específico |
| `PUT` | `/estoque/:id_produto` | Atualiza quantidade em estoque |

### Pedidos

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/pedidos` | Lista todos os pedidos |
| `GET` | `/pedidos/:id` | Busca pedido por ID com produto e venda relacionados |

---

## Códigos de Status HTTP

| Código | Significado |
|--------|-------------|
| `200` | Operação realizada com sucesso |
| `201` | Recurso criado com sucesso |
| `400` | Dados inválidos ou estoque insuficiente |
| `404` | Recurso não encontrado |
| `500` | Erro interno do servidor |

---

## Tecnologias Utilizadas

- **Node.js** — Runtime JavaScript
- **Express 4** — Framework web
- **CORS** — Middleware para Cross-Origin Resource Sharing
- **Swagger UI + swagger-jsdoc** — Documentação interativa da API

---

## Critérios do Desafio

| Critério | Status |
|----------|--------|
| Modelagem de dados com entidades e relacionamentos corretos | ✅ |
| Nomenclaturas claras e concisas nas tabelas e campos | ✅ |
| API REST com `POST /produtos` e `POST /vendas` | ✅ |
| Respostas corretas com códigos HTTP apropriados | ✅ |

---

## Autor

Desenvolvido como parte do **Desafio 06 — DNC School**.

**RID:** 164504
