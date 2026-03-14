const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const clientesRouter = require('./routes/clientes');
const produtosRouter = require('./routes/produtos');
const estoqueRouter = require('./routes/estoque');
const vendasRouter  = require('./routes/vendas');
const pedidosRouter = require('./routes/pedidos');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middlewares ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Swagger ──────────────────────────────────────────────────────────────────
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'DNCommerce API',
      version: '1.0.0',
      description: `
## Sistema de Gerenciamento de Estoque e Pedidos — DNCommerce

API REST desenvolvida com Node.js e Express para gerenciar produtos de beleza,
clientes, estoque, vendas e pedidos da loja DNCommerce.

### Entidades
- **Clientes** — Cadastro e gerenciamento de clientes
- **Produtos** — Catálogo de produtos de beleza
- **Estoque** — Controle de quantidade disponível por produto
- **Vendas** — Registro de vendas com cálculo automático do total
- **Pedidos** — Itens individuais de cada venda

### RID
Desenvolvido por **RID164504** — Desafio 06 DNC School
      `
    },
    servers: [{ url: `http://localhost:${PORT}`, description: 'Servidor local' }]
  },
  apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { background-color: #1a1a2e; }',
  customSiteTitle: 'DNCommerce API Docs'
}));

// ─── Rotas ────────────────────────────────────────────────────────────────────
app.use('/clientes', clientesRouter);
app.use('/produtos', produtosRouter);
app.use('/estoque',  estoqueRouter);
app.use('/vendas',   vendasRouter);
app.use('/pedidos',  pedidosRouter);

// ─── Rota raiz ────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.status(200).json({
    sistema: 'DNCommerce API',
    versao: '1.0.0',
    descricao: 'Sistema de gerenciamento de estoque e pedidos para loja de beleza',
    documentacao: `http://localhost:${PORT}/api-docs`,
    endpoints: {
      clientes: `http://localhost:${PORT}/clientes`,
      produtos:  `http://localhost:${PORT}/produtos`,
      estoque:   `http://localhost:${PORT}/estoque`,
      vendas:    `http://localhost:${PORT}/vendas`,
      pedidos:   `http://localhost:${PORT}/pedidos`
    }
  });
});

// ─── Middleware de erros ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ mensagem: 'Erro interno do servidor', erro: err.message });
});

// ─── Inicialização ────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 DNCommerce API rodando em http://localhost:${PORT}`);
  console.log(`📚 Documentação Swagger: http://localhost:${PORT}/api-docs\n`);
});

module.exports = app;
