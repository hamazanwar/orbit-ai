# Orbit — AI Chat Workspace

Orbit is a React + Vite frontend and Express + MongoDB backend with Gemini streaming responses.

## Features
- Register and sign in with a hashed password.
- User-specific conversations stored in MongoDB.
- Start a new conversation without deleting previous conversations.
- Reopen saved conversations from the sidebar.
- Gemini-powered streaming responses.

## Requirements
- Node.js 20+
- MongoDB Atlas or local MongoDB
- Gemini API key

## Setup

### 1. Backend
```bash
cd server
npm install
```
Copy `.env.example` to `.env` and configure `MONGO_URI`, `GEMINI_API_KEY`, and a long random `JWT_SECRET`.

```bash
npm run dev
```
The API runs at `http://localhost:5000`.

### 2. Frontend
In another terminal:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`.

## Important notes
- The backend no longer uses a shared `default-user`; chat records are scoped to the authenticated account.
- Existing conversations created under the old `default-user` are not automatically assigned to a newly registered account. They remain in MongoDB. If you need to migrate legacy chats, do so only after confirming which account should own them.
- Keep `.env` private. Never commit API keys or database credentials.
