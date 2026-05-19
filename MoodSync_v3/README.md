# MoodSync v3

MoodSync is a full-stack mental wellness social app with mood posting, AI care notes, anonymous mood matching, and a privacy-first safe space.

## Features

- JWT signup/login with profile avatar and bio.
- Mood feed with filters, likes, comments, and delete-your-own-post.
- AI mood suggestions with safe fallback messages when no OpenAI key is configured.
- Anonymous Mood Match chat with same-mood matching and mini conversation prompts.
- Safe Space for anonymous problem sharing, support reactions, replies, AI reflections, and mini-games.
- React dark UI with responsive sidebar and polished cards.
- FastAPI + MongoDB backend.

## Tech Stack

- Backend: FastAPI, MongoEngine, MongoDB, JWT, OpenAI SDK
- Frontend: React, React Router, Axios
- Auth: Bearer JWT

## Run Locally

Start MongoDB first. If it is already running on `mongodb://localhost:27017`, you can skip this.

Backend:

```bash
cd /home/anchal/Downloads/MoodSync_v3_upgraded/MoodSync_v3
./start_backend.sh
```

Frontend:

```bash
cd /home/anchal/Downloads/MoodSync_v3_upgraded/MoodSync_v3
./start_frontend.sh
```

Open:

```text
http://localhost:3000
```

API docs:

```text
http://localhost:8000/docs
```

## Environment

Copy `backend/.env.example` to `backend/.env` and edit values if needed.

```env
OPENAI_API_KEY=your_openai_api_key_here
MONGO_URI=mongodb://localhost:27017/moodsync
SECRET_KEY=change_this_to_a_long_random_secret
```

The app still works without a real OpenAI key by using built-in supportive fallback messages.

## Main API

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/signup` | Create account |
| POST | `/api/login` | Login and receive JWT |
| GET | `/api/me` | Current profile |
| PUT | `/api/me` | Update bio/avatar |
| POST | `/api/mood` | Post mood |
| GET | `/api/feed` | Mood feed |
| GET | `/api/my-moods` | My mood history |
| POST | `/api/like/{id}` | Toggle like |
| POST | `/api/comment/{id}` | Add comment |
| DELETE | `/api/mood/{id}` | Delete own mood |
| POST | `/api/match/find` | Anonymous mood match |
| POST | `/api/match/message` | Send anonymous match message |
| GET | `/api/safe-space/toolkit` | Safe-space rules and games |
| POST | `/api/safe-space/problems` | Share anonymous problem |
| POST | `/api/safe-space/problems/{id}/support` | Toggle support |
| POST | `/api/safe-space/problems/{id}/reply` | Anonymous reply |

## Verification

This project was smoke-tested for:

- Frontend production build.
- Backend app import.
- Signup/login.
- Mood post and feed.
- Safe Space toolkit/post.
- Mood Match find.
