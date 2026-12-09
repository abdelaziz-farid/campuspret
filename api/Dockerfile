FROM node:22-slim

# OpenSSL est nécessaire au moteur Prisma
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate

# L'image s'exécute avec l'utilisateur node, et non root
RUN chown -R node:node /app
USER node

EXPOSE 3000
CMD ["sh", "-c", "npx prisma migrate deploy && npx prisma db seed && npx tsx src/server.ts"]