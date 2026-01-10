#!/bin/bash

# Cores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' 

echo -e "${YELLOW}🚀 Iniciando Setup ..${NC}"

if ! docker info > /dev/null 2>&1; then
  echo -e "${RED}Erro: O Docker não está rodando. Por favor, inicie o Docker e tente novamente.${NC}"
  exit 1
fi

echo -e "${GREEN}✅ Docker detectado!${NC}"

# 2. Limpar containers antigos 
echo -e "${YELLOW}🧹 Limpando ambiente anterior...${NC}"
docker-compose down --remove-orphans

# 3. Subir os containers
echo -e "${YELLOW}🐳 Construindo e iniciando containers (Backend + DB)...${NC}"
echo -e "${YELLOW}☕ Isso pode demorar alguns minutos na primeira vez...${NC}"

# Roda em modo 'detached' (-d)
docker-compose up -d --build

if [ $? -eq 0 ]; then
  echo -e "${GREEN}✅ Ambiente rodando com sucesso!${NC}"
  echo -e "${GREEN}📡 API disponível em: http://localhost:3000${NC}"
  echo -e "${YELLOW}📡 Frontend disponível em: http://localhost:4200${NC}"
  echo -e "${YELLOW}📜 Exibindo logs da API (Pressione CTRL+C para sair dos logs, o container continuará rodando)${NC}"
  echo -e "---------------------------------------------------"
  
  # docker-compose logs -f backend
else
  echo -e "${RED}❌ Falha ao subir os containers.${NC}"
  exit 1
fi