#!/bin/bash

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}🧹 Parando e removendo containers do Desafio Zoppy...${NC}"

# O flag -v remove os volumes (apaga o banco de dados local para reiniciar do zero)
docker-compose down -v

echo -e "${GREEN}✅ Ambiente limpo com sucesso!${NC}"