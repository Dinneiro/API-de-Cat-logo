/**
 * API de Catálogo de Produtos
 * Projeto de portfólio - Node.js + Express
 *
 * Endpoints:
 * GET    /health
 * GET    /api/produtos
 * GET    /api/produtos/:id
 * POST   /api/produtos
 * PUT    /api/produtos/:id
 * DELETE /api/produtos/:id
 */

const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ---------- "Banco" em memória (seed) ----------
let nextId = 6;
let products = [
  { id: 1, name: 'Teclado Mecânico', category: 'Periféricos', price: 249.9, stock: 15, active: true, createdAt: new Date().toISOString() },
  { id: 2, name: 'Mouse Sem Fio', category: 'Periféricos', price: 129.9, stock: 30, active: true, createdAt: new Date().toISOString() },
  { id: 3, name: 'Monitor 24"', category: 'Monitores', price: 899.0, stock: 8, active: true, createdAt: new Date().toISOString() },
  { id: 4, name: 'Headset USB', category: 'Áudio', price: 179.9, stock: 20, active: true, createdAt: new Date().toISOString() },
  { id: 5, name: 'Cadeira Ergonômica', category: 'Escritório', price: 1299.0, stock: 5, active: true, createdAt: new Date().toISOString() }
];

// ---------- Utilitários ----------
function nowIso() {
  return new Date().toISOString();
}

function parseId(param) {
  const id = Number(param);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

function normalizeText(value) {
  return String(value || '').trim();
}

function validateProduct(payload, { partial = false } = {}) {
  const errors = [];
  const data = {};

  const has = (key) => Object.prototype.hasOwnProperty.call(payload, key);

  // name
  if (!partial || has('name')) {
    const name = normalizeText(payload.name);
    if (!name) {
      if (!partial) errors.push({ field: 'name', message: 'Nome é obrigatório.' });
    } else if (name.length < 2) {
      errors.push({ field: 'name', message: 'Nome deve ter pelo menos 2 caracteres.' });
    } else if (name.length > 120) {
      errors.push({ field: 'name', message: 'Nome deve ter no máximo 120 caracteres.' });
    } else {
      data.name = name;
    }
  }

  // category
  if (!partial || has('category')) {
    const category = normalizeText(payload.category);
    if (!category) {
      if (!partial) errors.push({ field: 'category', message: 'Categoria é obrigatória.' });
    } else if (category.length > 60) {
      errors.push({ field: 'category', message: 'Categoria deve ter no máximo 60 caracteres.' });
    } else {
      data.category = category;
    }
  }

  // price
  if (!partial || has('price')) {
    if (payload.price === undefined || payload.price === null || payload.price === '') {
      if (!partial) errors.push({ field: 'price', message: 'Preço é obrigatório.' });
    } else {
      const price = Number(payload.price);
      if (!Number.isFinite(price)) {
        errors.push({ field: 'price', message: 'Preço deve ser um número.' });
      } else if (price < 0) {
        errors.push({ field: 'price', message: 'Preço não pode ser negativo.' });
      } else {
        data.price = Math.round(price * 100) / 100;
      }
    }
  }

  // stock
  if (!partial || has('stock')) {
    if (payload.stock === undefined || payload.stock === null || payload.stock === '') {
      if (!partial) errors.push({ field: 'stock', message: 'Estoque é obrigatório.' });
    } else {
      const stock = Number(payload.stock);
      if (!Number.isInteger(stock)) {
        errors.push({ field: 'stock', message: 'Estoque deve ser um número inteiro.' });
      } else if (stock < 0) {
        errors.push({ field: 'stock', message: 'Estoque não pode ser negativo.' });
      } else {
        data.stock = stock;
      }
    }
  }

  // active (opcional)
  if (has('active')) {
    if (typeof payload.active !== 'boolean') {
      errors.push({ field: 'active', message: 'Active deve ser booleano (true/false).' });
    } else {
      data.active = payload.active;
    }
  }

  return { ok: errors.length === 0, errors, data };
}

function notFound(res) {
  return res.status(404).json({
    error: 'NOT_FOUND',
    message: 'Produto não encontrado.'
  });
}

// ---------- Rotas ----------
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: nowIso() });
});

// Lista produtos (com filtros opcionais)
app.get('/api/produtos', (req, res) => {
  const { category, search, active } = req.query;

  let result = [...products];

  if (category) {
    const cat = normalizeText(category).toLowerCase();
    result = result.filter((p) => p.category.toLowerCase() === cat);
  }

  if (search) {
    const q = normalizeText(search).toLowerCase();
    result = result.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }

  if (active !== undefined) {
    if (active === 'true') result = result.filter((p) => p.active === true);
    if (active === 'false') result = result.filter((p) => p.active === false);
  }

  res.json({
    total: result.length,
    items: result
  });
});

// Busca por ID
app.get('/api/produtos/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'INVALID_ID', message: 'ID inválido.' });
  }

  const product = products.find((p) => p.id === id);
  if (!product) return notFound(res);

  return res.json(product);
});

// Cria produto
app.post('/api/produtos', (req, res) => {
  const { ok, errors, data } = validateProduct(req.body || {}, { partial: false });
  if (!ok) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Dados inválidos.',
      details: errors
    });
  }

  const product = {
    id: nextId++,
    name: data.name,
    category: data.category,
    price: data.price,
    stock: data.stock,
    active: data.active !== undefined ? data.active : true,
    createdAt: nowIso(),
    updatedAt: nowIso()
  };

  products.push(product);
  return res.status(201).json(product);
});

// Atualiza produto (parcial)
app.put('/api/produtos/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'INVALID_ID', message: 'ID inválido.' });
  }

  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return notFound(res);

  const { ok, errors, data } = validateProduct(req.body || {}, { partial: true });
  if (!ok) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Dados inválidos.',
      details: errors
    });
  }

  if (Object.keys(data).length === 0) {
    return res.status(400).json({
      error: 'EMPTY_UPDATE',
      message: 'Informe ao menos um campo para atualizar.'
    });
  }

  const updated = {
    ...products[index],
    ...data,
    updatedAt: nowIso()
  };

  products[index] = updated;
  return res.json(updated);
});

// Remove produto
app.delete('/api/produtos/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'INVALID_ID', message: 'ID inválido.' });
  }

  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return notFound(res);

  const [removed] = products.splice(index, 1);
  return res.json({ message: 'Produto removido com sucesso.', item: removed });
});

// Rota não encontrada
app.use((req, res) => {
  res.status(404).json({
    error: 'ROUTE_NOT_FOUND',
    message: `Rota não encontrada: ${req.method} ${req.originalUrl}`
  });
});

// Erro de JSON malformado / outros erros
app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      error: 'INVALID_JSON',
      message: 'JSON inválido no corpo da requisição.'
    });
  }
  console.error(err);
  return res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: 'Erro interno no servidor.'
  });
});

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
