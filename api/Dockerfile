# node-server/Dockerfile.pm2
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install --only=production

FROM node:20-alpine

WORKDIR /app

# Устанавливаем pm2
RUN npm install -g pm2

# Устанавливаем curl для healthcheck
RUN apk add --no-cache curl

COPY --from=builder /app/node_modules ./node_modules
COPY . .

EXPOSE 3000

CMD ["pm2-runtime", "server.js"]
