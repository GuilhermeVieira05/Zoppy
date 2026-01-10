# Documentação da API - Zoppy

Base URL: `http://localhost:3000`

Observação: a API não exige autenticação por padrão. Ajuste o `PORT` no `.env` se necessário.

## Como rodar a API

1. Na raiz do repositório rode os scripts com Docker (recomendado):

```bash
chmod +x start.sh stop.sh
./start.sh
```

2. Ou execute o backend localmente:

```bash
cd backend
npm install
npm run start:dev
```

---

## Endpoints

Todos os endpoints aceitam e retornam JSON (`Content-Type: application/json`).

### Clients

- POST /clients
  - Cria um cliente.
  - Body:

```json
{
  "name": "João Silva",
  "email": "joao@example.com",
  "phone": "3328284749",
  "document": "54960800020"
}
```

  - Resposta (201): objeto do cliente criado.

- GET /clients
  - Lista clientes com filtros opcionais: `limit`, `offset`, `name`, `email`.
  - Exemplo: `/clients?limit=10&offset=0&name=Joao`

- GET /clients/:id
  - Retorna um cliente pelo `id`.

- PATCH /clients/:id
  - Atualiza parcialmente os dados de um cliente.
  - Body (qualquer campo pode ser omitido):

```json
{
  "name": "Nome Atualizado",
  "email": "novo@example.com",
  "phone": "+5511988887777",
  "document": "54960800020"
}
```

  - Resposta (200): objeto do cliente atualizado.

- DELETE /clients/:id
  - Remove um cliente pelo `id`.
  - Resposta (200/204): confirmação de remoção.

### Product

- POST /product
  - Cria um produto.
  - Body:

```json
{
  "name": "Camiseta básica",
  "description": "Camiseta 100% algodão",
  "price": 79.9,
  "stock": 100
}
```

- GET /product
  - Lista produtos com filtros opcionais: `limit`, `offset`, `name`, `minPrice`, `maxPrice`.

- GET /product/:id
  - Retorna um produto pelo `id`.

- PATCH /product/:id
  - Atualiza campos do produto (parcial).
  - Body: mesmo formato de `CreateProductDto`, campos opcionais.

- DELETE /product/:id
  - Remove o produto informado.

### Order

- POST /order
  - Cria um pedido.
  - Body:

```json
{
  "clientId": "<cliente-id>",
  "items": [
    { "productId": "<produto-id>", "quantity": 2 }
  ],
  "status": "pending"
}
```

- GET /order
  - Lista todos os pedidos.

- GET /order/:id
  - Retorna um pedido por `id`.

- PATCH /order/:id
  - Atualiza campos do pedido (por exemplo `status`).

- DELETE /order/:id
  - Remove o pedido.

- POST /order/:id/items
  - Adiciona um item ao pedido.
  - Body:

```json
{
  "productId": "<produto-id>",
  "quantity": 1
}
```

- DELETE /order/:id/items/:itemId
  - Remove o item `itemId` do pedido `id`.

---

## Tipos / DTOs (resumo)

- `CreateClienteDto`:
  - `name` (string), `email` (string), `phone` (string, formato BR)

- `CreateProductDto`:
  - `name` (string), `description` (string), `price` (number), `stock` (number)

- `CreateOrderDto`:
  - `clientId` (string), `items` (array de `{ productId, quantity }`), `status` (string)

## Exemplo rápido com curl

Criar cliente:

```bash
curl -X POST http://localhost:3000/clients \
  -H 'Content-Type: application/json' \
  -d '{"name":"João","email":"joao@example.com","phone":"+5511999999999"}'
```

Criar produto:

```bash
curl -X POST http://localhost:3000/product \
  -H 'Content-Type: application/json' \
  -d '{"name":"Camiseta","description":"Teste","price":49.9,"stock":10}'
```

Criar pedido (exemplo):

```bash
curl -X POST http://localhost:3000/order \
  -H 'Content-Type: application/json' \
  -d '{"clientId":"<id>","items":[{"productId":"<prod-id>","quantity":1}],"status":"pending"}'
```

---

Se quiser, posso gerar uma coleção Postman/Insomnia com esses endpoints. 
