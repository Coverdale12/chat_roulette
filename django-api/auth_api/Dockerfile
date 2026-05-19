# django-api/Dockerfile
FROM python:3.13-slim as builder

WORKDIR /app

# Установка системных зависимостей
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libffi-dev \
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*

# Копируем requirements и устанавливаем зависимости
COPY req.txt .
RUN pip install --user --no-cache-dir -r req.txt

# Финальный образ
FROM python:3.13-slim

WORKDIR /app

# Копируем зависимости из builder
COPY --from=builder /root/.local /root/.local

# Копируем код приложения
COPY . .

# Обновляем PATH
ENV PATH=/root/.local/bin:$PATH

# Создаём непривилегированного пользователя
RUN useradd -m -u 1000 django && chown -R django:django /app
USER django

# Открываем порт
EXPOSE 8000

# Команда запуска
CMD ["sh", "-c", "python manage.py migrate && python manage.py runserver 0.0.0.0:8000"]