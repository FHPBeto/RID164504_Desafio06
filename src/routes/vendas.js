const express = require('express');
const router = express.Router();
const db = require('../database');

/**
 * @swagger
 * tags:
 *   name: Vendas
 *   description: Registro e gerenciamento de vendas
 */

/**
 * @swagger
 * /vendas:
 *   get:
 *     summary: Lista todas as vendas
 *     tags: [Vendas]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pendente, concluida, cancelada]
 *         description: Filtrar por status da venda
 *     responses:
 *       200:
 *         description: Lista de vendas retornada com sucesso
 */
router.get('/', (req, res) => {
  let vendas = db.vendas;
  if (req.query.status) {
    vendas = vendas.filter(v => v.status_venda === req.query.status);
  }
  // Enriquece com dados do cliente
  const vendasEnriquecidas = vendas.map(v => {
    const cliente = db.clientes.find(c => c.id_cliente === v.id_cliente);
    const pedidos = db.pedidos.filter(p => p.id_venda === v.id_venda);
    return {
      ...v,
      nome_cliente: cliente ? cliente.nome_cliente : 'Cliente removido',
      total_itens: pedidos.length
    };
  });
  res.status(200).json(vendasEnriquecidas);
});

/**
 * @swagger
 * /vendas/{id}:
 *   get:
 *     summary: Busca uma venda pelo ID com todos os pedidos
 *     tags: [Vendas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Venda encontrada com seus pedidos
 *       404:
 *         description: Venda não encontrada
 */
router.get('/:id', (req, res) => {
  const venda = db.vendas.find(v => v.id_venda === parseInt(req.params.id));
  if (!venda) return res.status(404).json({ mensagem: 'Venda não encontrada' });

  const cliente = db.clientes.find(c => c.id_cliente === venda.id_cliente);
  const pedidos = db.pedidos
    .filter(p => p.id_venda === venda.id_venda)
    .map(p => {
      const produto = db.produtos.find(pr => pr.id_produto === p.id_produto);
      return { ...p, nome_produto: produto ? produto.nome_produto : 'Produto removido' };
    });

  res.status(200).json({ ...venda, cliente: cliente || null, pedidos });
});

/**
 * @swagger
 * /vendas:
 *   post:
 *     summary: Registra uma nova venda com seus pedidos
 *     tags: [Vendas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id_cliente, forma_pagamento, itens]
 *             properties:
 *               id_cliente:
 *                 type: integer
 *               forma_pagamento:
 *                 type: string
 *                 enum: [cartao_credito, cartao_debito, pix, boleto, dinheiro]
 *               itens:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [id_produto, quantidade_pedido]
 *                   properties:
 *                     id_produto:
 *                       type: integer
 *                     quantidade_pedido:
 *                       type: integer
 *     responses:
 *       201:
 *         description: Venda registrada com sucesso
 *       400:
 *         description: Dados inválidos ou estoque insuficiente
 *       404:
 *         description: Cliente ou produto não encontrado
 */
router.post('/', (req, res) => {
  const { id_cliente, forma_pagamento, itens } = req.body;

  if (!id_cliente || !forma_pagamento || !itens || !Array.isArray(itens) || itens.length === 0) {
    return res.status(400).json({ mensagem: 'id_cliente, forma_pagamento e itens são obrigatórios' });
  }

  const cliente = db.clientes.find(c => c.id_cliente === parseInt(id_cliente));
  if (!cliente) return res.status(404).json({ mensagem: 'Cliente não encontrado' });

  // Valida todos os produtos e verifica estoque
  const itensProntos = [];
  for (const item of itens) {
    const produto = db.produtos.find(p => p.id_produto === parseInt(item.id_produto));
    if (!produto) return res.status(404).json({ mensagem: `Produto ID ${item.id_produto} não encontrado` });

    const estoque = db.estoque.find(e => e.id_produto === produto.id_produto);
    if (!estoque || estoque.quantidade_disponivel < item.quantidade_pedido) {
      return res.status(400).json({
        mensagem: `Estoque insuficiente para "${produto.nome_produto}". Disponível: ${estoque ? estoque.quantidade_disponivel : 0}`
      });
    }
    itensProntos.push({ produto, estoque, quantidade: parseInt(item.quantidade_pedido) });
  }

  // Cria a venda
  const valor_total = itensProntos.reduce((acc, i) => acc + (i.produto.preco_produto * i.quantidade), 0);
  const novaVenda = {
    id_venda: db.nextId('vendas'),
    id_cliente: parseInt(id_cliente),
    valor_total: parseFloat(valor_total.toFixed(2)),
    status_venda: 'concluida',
    forma_pagamento,
    data_venda: new Date()
  };
  db.vendas.push(novaVenda);

  // Cria os pedidos e debita do estoque
  const novosPedidos = itensProntos.map(i => {
    const pedido = {
      id_pedido: db.nextId('pedidos'),
      id_venda: novaVenda.id_venda,
      id_produto: i.produto.id_produto,
      quantidade_pedido: i.quantidade,
      preco_unitario: i.produto.preco_produto,
      subtotal: parseFloat((i.produto.preco_produto * i.quantidade).toFixed(2))
    };
    db.pedidos.push(pedido);
    // Debita do estoque
    i.estoque.quantidade_disponivel -= i.quantidade;
    i.estoque.ultima_atualizacao = new Date();
    return { ...pedido, nome_produto: i.produto.nome_produto };
  });

  res.status(201).json({
    mensagem: 'Venda registrada com sucesso',
    venda: novaVenda,
    pedidos: novosPedidos
  });
});

/**
 * @swagger
 * /vendas/{id}/status:
 *   patch:
 *     summary: Atualiza o status de uma venda
 *     tags: [Vendas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status_venda]
 *             properties:
 *               status_venda:
 *                 type: string
 *                 enum: [pendente, concluida, cancelada]
 *     responses:
 *       200:
 *         description: Status atualizado com sucesso
 *       404:
 *         description: Venda não encontrada
 */
router.patch('/:id/status', (req, res) => {
  const idx = db.vendas.findIndex(v => v.id_venda === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ mensagem: 'Venda não encontrada' });
  const statusValidos = ['pendente', 'concluida', 'cancelada'];
  if (!statusValidos.includes(req.body.status_venda)) {
    return res.status(400).json({ mensagem: `Status inválido. Use: ${statusValidos.join(', ')}` });
  }
  db.vendas[idx].status_venda = req.body.status_venda;
  res.status(200).json({ mensagem: 'Status da venda atualizado', venda: db.vendas[idx] });
});

module.exports = router;
