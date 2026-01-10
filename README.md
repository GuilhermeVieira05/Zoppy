# 🚀 Desafio Técnico - Zoppy

Este repositório contém a solução do desafio técnico — uma aplicação Full Stack para gerenciamento de clientes.

**Resumo:** Backend em NestJS + TypeORM (PostgreSQL) e frontend em Angular (SPA). O repositório inclui configurações para rodar localmente com ou sem Docker.

**Principais tecnologias**
- Backend: `Node.js`, `TypeScript`, `NestJS`, `TypeORM`, `PostgreSQL`.
- Frontend: `Angular` (SPA) + `TypeScript` + `Tailwind`.
- Infra: `Docker`.

---

**Portas padrão**
- API (backend): `3000`
- Banco PostgreSQL (quando com Docker via `docker-compose.yml`): `5432` (host).

---

**Requisitos locais**
- Node.js (recomenda-se v18+ / v20)
- npm ou yarn
- (Opcional) Docker e Docker Compose para execução em containers

---

## Rodando a Aplicação (passo a passo)

1) Clone o repositório e entre na pasta:

```bash
git clone https://github.com/<seu-usuario>/Zoppy.git
cd Zoppy
```

2) Docker (recomendado)

- **Linux / macOS**

```bash
# na raiz do repositório
chmod +x start.sh stop.sh
./start.sh

# para parar/remover
./stop.sh
```

- **Windows (PowerShell ou CMD)**

```powershell
# na raiz do repositório (PowerShell ou CMD)
docker-compose up -d --build
docker-compose logs -f backend

# para parar/remover
docker-compose down -v
```

> Nota: em Windows o primeiro build pode ser mais lento. O `docker-compose.yml` expõe o Postgres em 5432 no host; se precisar conectar externamente, use `DB_PORT=5432`.

**Após iniciar com Docker, a aplicação estará disponível em:**
- Frontend (Angular): `http://localhost:4200`
- Backend (API): `http://localhost:3000`
- Banco de dados (PostgreSQL): `localhost:5434`

---

## Rodando sem Docker (desenvolvimento local)

Você pode rodar o backend e o frontend diretamente em sua máquina.

### Backend (NestJS)

1. Navegue até a pasta do backend:

```bash
cd backend
```

2. Copie ou crie um arquivo `.env` na pasta `backend` com as variáveis necessárias. Exemplo:

```env
DB_HOST=db.mtqddxoefgojdjumtccc.supabase.co
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=Zoppy_Desafio%
DB_NAME=postgres
PORT=3000
```

3. Instale dependências e execute em modo de desenvolvimento:

```bash
npm install
npm run start:dev
```

4. A API ficará disponível em `http://localhost:3000`.

> **Usando Supabase (banco na nuvem):**
>
> Se preferir usar um banco de dados gerenciado, configure as variáveis no `.env` com suas credenciais do Supabase:
>
> ```env
> DB_HOST=db.mtqddxoefgojdjumtccc.supabase.co
> DB_PORT=5432
> DB_USER=postgres
> DB_PASSWORD=Zoppy_Desafio%
> DB_NAME=postgres
> PORT=3000
> ```
>
> Com Supabase configurado, não é necessário rodar o container do Postgres localmente.
> Por ser um banco de dados de teste, as variáveis acima estão ligadas a um banco de dados no Supabase e podem ser utilizadas.

> **Usando Postgres local via Docker:**
>
> Se você não tiver um PostgreSQL local e não quiser usar Supabase, pode iniciar apenas o serviço do banco via Docker:
>
> ```bash
> docker run -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=zoppy_db -p 5432:5432 -d postgres:15-alpine
> ```

### Frontend (Angular)

Para rodar o frontend localmente:

1. Entre na pasta do frontend:

```bash
cd frontend
```

2. Instale dependências:

```bash
npm install
```

3. Inicie o servidor de desenvolvimento:

```bash
ng serve --open
```

Por padrão o Angular serve em `http://localhost:4200`. Garanta que o front aponte para `http://localhost:3000` para as chamadas à API.

---

## Testes

No backend você pode rodar os testes com:

```bash
cd backend
npm test
```

---

## Observações / Dicas
- O backend está configurado para usar `TypeORM` com `synchronize: true` em desenvolvimento — útil para evolução de esquema.
- Verifique `backend/.env` ou `docker-compose.yml` para valores das variáveis de ambiente.
- Se encontrar problemas de conexão com o Postgres ao usar Docker, confira mapeamento de portas em `docker-compose.yml` e ajuste `DB_PORT` no `.env`.


## Documentação da API

A documentação da API está disponível em `docs/API.md` com descrição de endpoints, exemplos de request/response e instruções para rodar a API localmente.

Veja: [Documentação da API](docs/API.md)

