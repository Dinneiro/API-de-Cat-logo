# API de Catálogo (Node.js + Express)

Projeto de portfólio back-end: uma API REST simples para gerenciar produtos (CRUD), com validação de dados e respostas HTTP adequadas.

## 🎯 Objetivo
Demonstrar fundamentos de back-end para vagas de **Dev Júnior / Estágio / TI**:
- criação de API REST
- validação de entrada
- organização de rotas
- tratamento de erros
- documentação de uso

## 🚀 Tecnologias
- Node.js (18+)
- Express

## 📦 Como rodar

```bash
npm install
npm start
```

A API sobe em: `http://localhost:3000`

Health check: `http://localhost:3000/health`

## 🔌 Endpoints

| Método | Rota | Descrição |
|---|---|---|
| GET | `/health` | Status da API |
| GET | `/api/produtos` | Lista produtos (com filtros) |
| GET | `/api/produtos/:id` | Busca produto por ID |
| POST | `/api/produtos` | Cria produto |
| PUT | `/api/produtos/:id` | Atualiza produto (parcial) |
| DELETE | `/api/produtos/:id` | Remove produto |

### Filtros (GET /api/produtos)
- `category` — filtra por categoria (ex.: `Periféricos`)
- `search` — busca por nome/categoria
- `active` — `true` ou `false`

Exemplo:
```bash
curl "http://localhost:3000/api/produtos?category=Perif%C3%A9ricos&search=mouse"
```

## 📝 Exemplos de requisição

### Criar produto (POST)
```bash
curl -X POST http://localhost:3000/api/produtos \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Webcam HD",
    "category": "Periféricos",
    "price": 199.90,
    "stock": 12,
    "active": true
  }'
```

### Atualizar produto (PUT)
```bash
curl -X PUT http://localhost:3000/api/produtos/1 \
  -H "Content-Type: application/json" \
  -d '{ "price": 229.90, "stock": 10 }'
```

### Remover produto (DELETE)
```bash
curl -X DELETE http://localhost:3000/api/produtos/1
```

## ✅ Validações implementadas
- `name`: obrigatório (2 a 120 chars)
- `category`: obrigatório
- `price`: número >= 0
- `stock`: inteiro >= 0
- `active`: booleano (opcional)
- ID inválido retorna `400`
- Produto inexistente retorna `404`
- JSON inválido retorna `400`

## 📁 Estrutura
```text
.
├── server.js
├── package.json
├── .gitignore
└── README.md
```

## 🔮 Melhorias futuras
- Persistência com SQLite/PostgreSQL
- Testes automatizados (Jest/Supertest)
- Paginação e ordenação
- Autenticação (JWT)
- Swagger/OpenAPI

## 👤 Autor
**Thiago Oliveira**  
- GitHub: https://github.com/Dinneiro
- LinkedIn: https://www.linkedin.com/in/thiagooliveirabydev/

---
Projeto criado para fins de estudo e portfólio.
