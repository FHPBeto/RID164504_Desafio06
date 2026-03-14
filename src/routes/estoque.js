const express = require('express');
const router = express.Router();
const db = require('../database');

/**
 * @swagger
 * tags:
 *   name: Estoque
 *   description: Controle de estoque de produtos
 */

/**
 * @swagger
 * /estoque:
 *   get:
 *     summary: Lista o estoque de todos os produtos
 *     tags: [Estoque]
 *     responses:
 *       200:
 *         description: Estoque retornado com sucesso
 */
router.get('/', (req, res) => {
  const estoqueComProdutos = db.estoque.map(e => {
    const produto = db.produtos.find(p => p.id_produto === e.id_produto);
    return {
      ...e,
      nome_produto: produto ? produto.nome_produto : 'Produto removido',
      categoria_produto: produto ? produto.categoria_produto : null,
      alerta_estoque_baixo: e.quantidade_disponivel <= e.quantidade_minima
    };
  });
  res.status(200).json(estoqueComProdutos);
});

/**
 * @swagger
 * /estoque/{id_produto}:
 *   get:
 *     summary: Consulta o estoque de um produto específico
 *     tags: [Estoque]
 *     parameters:
 *       - in: path
 *         name: id_produto
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Estoque do produto encontrado
 *       404:
 *         description: Produto não encontrado no estoque
 */
router.get('/:id_produto', (req, res) => {
  const estoque = db.estoque.find(e => e.id_produto === parseInt(req.params.id_produto));
  if (!estoque) return res.status(404).json({ mensagem: 'Produto não encontrado no estoque' });
  const produto = db.produtos.find(p => p.id_produto === estoque.id_produto);
  res.status(200).json({
    ...estoque,
    nome_produto: produto ? produto.nome_produto : null,
    alerta_estoque_baixo: estoque.quantidade_disponivel <= estoque.quantidade_minima
  });
});

/**
 * @swagger
 * /estoque/{id_produto}:
 *   put:
 *     summary: Atualiza a quantidade em estoque de um produto
 *     tags: [Estoque]
 *     parameters:
 *       - in: path
 *         name: id_produto
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quantidade_disponivel]
 *             properties:
 *               quantidade_disponivel:
 *                 type: integer
 *               quantidade_minima:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Estoque atualizado com sucesso
 *       400:
 *         description: Dados inválidos
 *       404:
 *         description: Produto não encontrado no estoque
 */
router.put('/:id_produto', (req, res) => {
  const idx = db.estoque.findIndex(e => e.id_produto === parseInt(req.params.id_produto));
  if (idx === -1) return res.status(404).json({ mensagem: 'Produto não encontrado no estoque' });
  const { quantidade_disponivel, quantidade_minima } = req.body;
  if (quantidade_disponivel !== undefined && (isNaN(quantidade_disponivel) || quantidade_disponivel < 0)) {
    return res.status(400).json({ mensagem: 'quantidade_disponivel deve ser um número inteiro não negativo' });
  }
  db.estoque[idx] = {
    ...db.estoque[idx],
    quantidade_disponivel: quantidade_disponivel !== undefined ? parseInt(quantidade_disponivel) : db.estoque[idx].quantidade_disponivel,
    quantidade_minima: quantidade_minima !== undefined ? parseInt(quantidade_minima) : db.estoque[idx].quantidade_minima,
    ultima_atualizacao: new Date()
  };
  res.status(200).json({ mensagem: 'Estoque atualizado com sucesso', estoque: db.estoque[idx] });
});

module.exports = router;
