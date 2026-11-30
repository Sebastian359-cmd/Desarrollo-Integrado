
# ==========================================
# ETAPA 1: CONSTRUCCIÓN DE ANGULAR
# ==========================================
FROM node:24-alpine AS build
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm ci

# Copiar el código del frontend
COPY . .

# Construir Angular para producción
RUN npm run build

# ==========================================
# ETAPA 2: SERVIDOR WEB NGINX
# ==========================================
FROM nginx:alpine

# Copiar los archivos compilados de Angular
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html

# Puerto HTTP
EXPOSE 80
