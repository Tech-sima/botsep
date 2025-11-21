# BotSep

Веб-приложение для отслеживания занятости user bots.

## Стек
- Backend: Node.js + Express + SQLite + WebSocket
- Frontend: React + Webpack
- Стилистика: тёмно-голубая

## Запуск

### Backend
1. Перейдите в папку `backend`
2. Установите зависимости:
   ```powershell
   npm install
   ```
3. Запустите сервер:
   ```powershell
   npm start
   ```

### Frontend
1. Перейдите в папку `frontend`
2. Установите зависимости:
   ```powershell
   npm install
   ```
3. Запустите фронтенд:
   ```powershell
   npm start
   ```

## Описание
- Слева: ввод списка user bots
- Справа: статус (занят/свободен)
- Синхронизация между пользователями через WebSocket
- Данные сохраняются в базе
