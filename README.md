# 🎲 Чат рулетка

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Django](https://img.shields.io/badge/Django-5.0-green.svg)](https://www.djangoproject.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![Docker](https://img.shields.io/badge/Docker-✔-blue.svg)](https://www.docker.com/)

## 📖 О проекте

**Чат рулетка** - это современный анонимный видеочат, который случайным образом соединяет пользователей со всего мира для интересного общения. Данный проект разрабатывался в рамках дипломного задания.

### ✨ Особенности

- 🎯 **Случайный поиск собеседников** - мгновенное соединение с новыми людьми
- 🔐 **Авторизация и регистрация** - удобная система входа
- 💬 **Текстовый чат** - обменивайтесь сообщениями в реальном времени
- 📁 **Обмен файлами** - отправляйте файлы находясь в чате с собеседником
- 🌍 **Международные комнаты** - общайтесь с людьми из разных стран
- 🏳️ **Национальные комнаты** - находите собеседников из своей страны
- 🛡️ **Система жалоб и блокировок** - безопасное общение

### 🏗 Архитектура



## 🚀 Быстрый старт

### 📋 Требования

- Docker 20.10+
- Docker Compose 2.0+
- Git

### 💻 Установка и запуск

```bash
# 1. Клонировать репозиторий
git clone https://github.com/Coverdale12/chat_roulette.git
cd chat_roulette

# 2. Запустить все сервисы
docker-compose up -d --build

# 3. Создать суперпользователя
docker exec -it django-app python manage.py createsuperuser

# 4. В браузере открываем http://localhost:4173
