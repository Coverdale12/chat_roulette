# react-client/Dockerfile
FROM node:22-slim as builder

WORKDIR /app

# Копируем package.json и устанавливаем зависимости
COPY package*.json ./
RUN npm ci

# Копируем код и собираем приложение
COPY . .
RUN npm run build

# Финальный образ для preview
FROM node:22-slim

WORKDIR /app

# Устанавливаем serve для статики и vite preview
RUN npm install -g serve

# Копируем собранное приложение из builder
COPY --from=builder /app/dist ./dist

# Создаём непривилегированного пользователя
RUN useradd -m -u 1000 reactuser && chown -R reactuser:reactuser /app
USER reactuser

# Открываем порт
EXPOSE 4173

# Команда запуска preview режима
CMD ["serve", "-s", "dist", "-l", "4173"]