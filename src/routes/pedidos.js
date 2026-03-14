const express = require('express');
const router = express.Router();
const db = require('../database');

/**
 * @swagger
 * tags:
 *   name: Pedidos
 *   description: Consulta de itens de pedidos
 */

/**
 * @swagger
 * /pedidos:
 *   get:
 *     summary: Lista todos os pedidos
 *     tags: [Pedidos]
 *     responses:
 *       200:
 *         description: Lista de pedidos retornada com sucesso
 */
router.get('/', (req, res) => {
  const pedidosEnriquecidos = db.pedidos.map(p => {
    const produto = db.produtos.find(pr => pr.id_produto === p.id_produto);
    const venda = db.vendas.find(v => v.id_venda === p.id_venda);
    return {
      ...p,
      nome_produto: produto ? produto.nome_produto : 'Produto removido',
      data_venda: venda ? venda.data_venda : null
    };
  });
  res.status(200).json(pedidosEnriquecidos);
});

/**
 * @swagger
 * /pedidos/{id}:
 *   get:
 *     summary: Busca um pedido pelo ID
 *     tags: [Pedidos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Pedido encontrado
 *       404:
 *         description: Pedido não encontrado
 */
router.get('/:id', (req, res) => {
  const pedido = db.pedidos.find(p => p.id_pedido === parseInt(req.params.id));
  if (!pedido) return res.status(404).json({ mensagem: 'Pedido não encontrado' });
  const produto = db.produtos.find(pr => pr.id_produto === pedido.id_produto);
  const venda = db.vendas.find(v => v.id_venda === pedido.id_venda);
  res.status(200).json({
    ...pedido,
    produto: produto || null,
    venda: venda || null
  });
});

module.exports = router;
