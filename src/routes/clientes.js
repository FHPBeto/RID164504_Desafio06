const express = require('express');
const router = express.Router();
const db = require('../database');

/**
 * @swagger
 * tags:
 *   name: Clientes
 *   description: Gerenciamento de clientes
 */

/**
 * @swagger
 * /clientes:
 *   get:
 *     summary: Lista todos os clientes
 *     tags: [Clientes]
 *     responses:
 *       200:
 *         description: Lista de clientes retornada com sucesso
 */
router.get('/', (req, res) => {
  res.status(200).json(db.clientes);
});

/**
 * @swagger
 * /clientes/{id}:
 *   get:
 *     summary: Busca um cliente pelo ID
 *     tags: [Clientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Cliente encontrado
 *       404:
 *         description: Cliente não encontrado
 */
router.get('/:id', (req, res) => {
  const cliente = db.clientes.find(c => c.id_cliente === parseInt(req.params.id));
  if (!cliente) return res.status(404).json({ mensagem: 'Cliente não encontrado' });
  res.status(200).json(cliente);
});

/**
 * @swagger
 * /clientes:
 *   post:
 *     summary: Cadastra um novo cliente
 *     tags: [Clientes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome_cliente, email_cliente]
 *             properties:
 *               nome_cliente:
 *                 type: string
 *               email_cliente:
 *                 type: string
 *               telefone_cliente:
 *                 type: string
 *               endereco_cliente:
 *                 type: string
 *     responses:
 *       201:
 *         description: Cliente cadastrado com sucesso
 *       400:
 *         description: Dados inválidos
 */
router.post('/', (req, res) => {
  const { nome_cliente, email_cliente, telefone_cliente, endereco_cliente } = req.body;
  if (!nome_cliente || !email_cliente) {
    return res.status(400).json({ mensagem: 'nome_cliente e email_cliente são obrigatórios' });
  }
  const emailExiste = db.clientes.find(c => c.email_cliente === email_cliente);
  if (emailExiste) {
    return res.status(400).json({ mensagem: 'E-mail já cadastrado' });
  }
  const novoCliente = {
    id_cliente: db.nextId('clientes'),
    nome_cliente,
    email_cliente,
    telefone_cliente: telefone_cliente || null,
    endereco_cliente: endereco_cliente || null,
    data_cadastro: new Date()
  };
  db.clientes.push(novoCliente);
  res.status(201).json({ mensagem: 'Cliente cadastrado com sucesso', cliente: novoCliente });
});

/**
 * @swagger
 * /clientes/{id}:
 *   put:
 *     summary: Atualiza um cliente existente
 *     tags: [Clientes]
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
 *     responses:
 *       200:
 *         description: Cliente atualizado com sucesso
 *       404:
 *         description: Cliente não encontrado
 */
router.put('/:id', (req, res) => {
  const idx = db.clientes.findIndex(c => c.id_cliente === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ mensagem: 'Cliente não encontrado' });
  db.clientes[idx] = { ...db.clientes[idx], ...req.body, id_cliente: db.clientes[idx].id_cliente };
  res.status(200).json({ mensagem: 'Cliente atualizado com sucesso', cliente: db.clientes[idx] });
});

/**
 * @swagger
 * /clientes/{id}:
 *   delete:
 *     summary: Remove um cliente
 *     tags: [Clientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Cliente removido com sucesso
 *       404:
 *         description: Cliente não encontrado
 */
router.delete('/:id', (req, res) => {
  const idx = db.clientes.findIndex(c => c.id_cliente === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ mensagem: 'Cliente não encontrado' });
  db.clientes.splice(idx, 1);
  res.status(200).json({ mensagem: 'Cliente removido com sucesso' });
});

module.exports = router;
