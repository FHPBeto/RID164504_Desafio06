/**
 * Banco de dados em memória — DNCommerce
 * Simula as tabelas relacionais definidas no modelo ER.
 * Em produção, substituir por MySQL/PostgreSQL com as mesmas queries.
 */

const db = {
  clientes: [
    {
      id_cliente: 1,
      nome_cliente: 'Ana Paula Silva',
      email_cliente: 'ana.silva@email.com',
      telefone_cliente: '(11) 98765-4321',
      endereco_cliente: 'Rua das Flores, 123 - São Paulo/SP',
      data_cadastro: new Date('2024-01-10T10:00:00Z')
    },
    {
      id_cliente: 2,
      nome_cliente: 'Beatriz Costa',
      email_cliente: 'beatriz.costa@email.com',
      telefone_cliente: '(21) 97654-3210',
      endereco_cliente: 'Av. Copacabana, 456 - Rio de Janeiro/RJ',
      data_cadastro: new Date('2024-02-15T14:30:00Z')
    },
    {
      id_cliente: 3,
      nome_cliente: 'Carla Mendes',
      email_cliente: 'carla.mendes@email.com',
      telefone_cliente: '(31) 96543-2109',
      endereco_cliente: 'Rua da Liberdade, 789 - Belo Horizonte/MG',
      data_cadastro: new Date('2024-03-20T09:15:00Z')
    }
  ],

  produtos: [
    {
      id_produto: 1,
      nome_produto: 'Sérum Vitamina C',
      descricao_produto: 'Sérum facial com vitamina C para iluminar e uniformizar o tom da pele',
      preco_produto: 89.90,
      categoria_produto: 'Skincare',
      data_cadastro: new Date('2024-01-05T08:00:00Z')
    },
    {
      id_produto: 2,
      nome_produto: 'Batom Matte Rosé',
      descricao_produto: 'Batom de longa duração com acabamento matte na cor rosé',
      preco_produto: 34.90,
      categoria_produto: 'Maquiagem',
      data_cadastro: new Date('2024-01-05T08:00:00Z')
    },
    {
      id_produto: 3,
      nome_produto: 'Shampoo Hidratante',
      descricao_produto: 'Shampoo com fórmula hidratante para cabelos secos e danificados',
      preco_produto: 45.00,
      categoria_produto: 'Cabelos',
      data_cadastro: new Date('2024-01-05T08:00:00Z')
    },
    {
      id_produto: 4,
      nome_produto: 'Perfume Floral 50ml',
      descricao_produto: 'Eau de parfum com notas florais de jasmim e rosa',
      preco_produto: 159.90,
      categoria_produto: 'Perfumaria',
      data_cadastro: new Date('2024-01-05T08:00:00Z')
    }
  ],

  estoque: [
    { id_estoque: 1, id_produto: 1, quantidade_disponivel: 50, quantidade_minima: 10, ultima_atualizacao: new Date() },
    { id_estoque: 2, id_produto: 2, quantidade_disponivel: 120, quantidade_minima: 20, ultima_atualizacao: new Date() },
    { id_estoque: 3, id_produto: 3, quantidade_disponivel: 80, quantidade_minima: 15, ultima_atualizacao: new Date() },
    { id_estoque: 4, id_produto: 4, quantidade_disponivel: 30, quantidade_minima: 5, ultima_atualizacao: new Date() }
  ],

  vendas: [
    {
      id_venda: 1,
      id_cliente: 1,
      valor_total: 124.80,
      status_venda: 'concluida',
      forma_pagamento: 'cartao_credito',
      data_venda: new Date('2024-03-01T11:00:00Z')
    },
    {
      id_venda: 2,
      id_cliente: 2,
      valor_total: 159.90,
      status_venda: 'concluida',
      forma_pagamento: 'pix',
      data_venda: new Date('2024-03-05T15:30:00Z')
    }
  ],

  pedidos: [
    { id_pedido: 1, id_venda: 1, id_produto: 1, quantidade_pedido: 1, preco_unitario: 89.90, subtotal: 89.90 },
    { id_pedido: 2, id_venda: 1, id_produto: 2, quantidade_pedido: 1, preco_unitario: 34.90, subtotal: 34.90 },
    { id_pedido: 3, id_venda: 2, id_produto: 4, quantidade_pedido: 1, preco_unitario: 159.90, subtotal: 159.90 }
  ],

  // Contadores de ID auto-incremento
  _counters: {
    clientes: 4,
    produtos: 5,
    estoque: 5,
    vendas: 3,
    pedidos: 4
  }
};

/**
 * Gera o próximo ID auto-incremento para uma entidade
 * @param {string} entity - Nome da entidade
 * @returns {number} Próximo ID disponível
 */
db.nextId = function (entity) {
  return this._counters[entity]++;
};

module.exports = db;
