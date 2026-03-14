const express = require('express');
const router = express.Router();
const db = require('../database');

/**
 * @swagger
 * tags:
 *   name: Produtos
 *   description: Gerenciamento de produtos
 */

/**
 * @swagger
 * /produtos:
 *   get:
 *     summary: Lista todos os produtos
 *     tags: [Produtos]
 *     parameters:
 *       - in: query
 *         name: categoria
 *         schema:
 *           type: string
 *         description: Filtrar por categoria
 *     responses:
 *       200:
 *         description: Lista de produtos retornada com sucesso
 */
router.get('/', (req, res) => {
  let produtos = db.produtos;
  if (req.query.categoria) {
    produtos = produtos.filter(p =>
      p.categoria_produto.toLowerCase() === req.query.categoria.toLowerCase()
    );
  }
  res.status(200).json(produtos);
});

/**
 * @swagger
 * /produtos/{id}:
 *   get:
 *     summary: Busca um produto pelo ID
 *     tags: [Produtos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Produto encontrado
 *       404:
 *         description: Produto não encontrado
 */
router.get('/:id', (req, res) => {
  const produto = db.produtos.find(p => p.id_produto === parseInt(req.params.id));
  if (!produto) return res.status(404).json({ mensagem: 'Produto não encontrado' });

  // Inclui informação de estoque junto ao produto
  const estoque = db.estoque.find(e => e.id_produto === produto.id_produto);
  res.status(200).json({ ...produto, estoque: estoque || null });
});

/**
 * @swagger
 * /produtos:
 *   post:
 *     summary: Cadastra um novo produto
 *     tags: [Produtos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome_produto, preco_produto]
 *             properties:
 *               nome_produto:
 *                 type: string
 *               descricao_produto:
 *                 type: string
 *               preco_produto:
 *                 type: number
 *               categoria_produto:
 *                 type: string
 *               quantidade_inicial:
 *                 type: integer
 *                 description: Quantidade inicial no estoque
 *     responses:
 *       201:
 *         description: Produto cadastrado com sucesso
 *       400:
 *         description: Dados inválidos
 */
router.post('/', (req, res) => {
  const { nome_produto, descricao_produto, preco_produto, categoria_produto, quantidade_inicial } = req.body;
  if (!nome_produto || preco_produto === undefined) {
    return res.status(400).json({ mensagem: 'nome_produto e preco_produto são obrigatórios' });
  }
  if (isNaN(preco_produto) || preco_produto < 0) {
    return res.status(400).json({ mensagem: 'preco_produto deve ser um número positivo' });
  }

  const novoProduto = {
    id_produto: db.nextId('produtos'),
    nome_produto,
    descricao_produto: descricao_produto || '',
    preco_produto: parseFloat(preco_produto),
    categoria_produto: categoria_produto || 'Geral',
    data_cadastro: new Date()
  };
  db.produtos.push(novoProduto);

  // Cria registro de estoque automaticamente
  const novoEstoque = {
    id_estoque: db.nextId('estoque'),
    id_produto: novoProduto.id_produto,
    quantidade_disponivel: quantidade_inicial || 0,
    quantidade_minima: 10,
    ultima_atualizacao: new Date()
  };
  db.estoque.push(novoEstoque);

  res.status(201).json({
    mensagem: 'Produto cadastrado com sucesso',
    produto: novoProduto,
    estoque: novoEstoque
  });
});

/**
 * @swagger
 * /produtos/{id}:
 *   put:
 *     summary: Atualiza um produto existente
 *     tags: [Produtos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Produto atualizado com sucesso
 *       404:
 *         description: Produto não encontrado
 */
router.put('/:id', (req, res) => {
  const idx = db.produtos.findIndex(p => p.id_produto === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ mensagem: 'Produto não encontrado' });
  if (req.body.preco_produto !== undefined && (isNaN(req.body.preco_produto) || req.body.preco_produto < 0)) {
    return res.status(400).json({ mensagem: 'preco_produto deve ser um número positivo' });
  }
  db.produtos[idx] = { ...db.produtos[idx], ...req.body, id_produto: db.produtos[idx].id_produto };
  res.status(200).json({ mensagem: 'Produto atualizado com sucesso', produto: db.produtos[idx] });
});

/**
 * @swagger
 * /produtos/{id}:
 *   delete:
 *     summary: Remove um produto
 *     tags: [Produtos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Produto removido com sucesso
 *       404:
 *         description: Produto não encontrado
 */
router.delete('/:id', (req, res) => {
  const idx = db.produtos.findIndex(p => p.id_produto === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ mensagem: 'Produto não encontrado' });
  db.produtos.splice(idx, 1);
  // Remove também do estoque
  const estoqueIdx = db.estoque.findIndex(e => e.id_produto === parseInt(req.params.id));
  if (estoqueIdx !== -1) db.estoque.splice(estoqueIdx, 1);
  res.status(200).json({ mensagem: 'Produto removido com sucesso' });
});

module.exports = router;
