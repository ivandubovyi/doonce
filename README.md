# DoOnce

Chatbot for generating AI agents, bots, and model plans — hosted at `/chat`.

## Setup

```bash
npm install
cp .env.example .env.local
# Set AI_GATEWAY_API_KEY (server-only)
# Optional: Stripe payment links / STRIPE_SECRET_KEY
npm run dev
```

- `/` — landing
- `/chat` — product chatbot
- `/pricing` — Pro / Founding / Studio
- `/api/chat` — streaming chat API

Users never paste API keys. Keys stay on the server.
