# AIFolio — Interactive AI Portfolio

AIFolio is an interactive, ChatGPT-style AI portfolio that lets recruiters chat directly with an AI assistant grounded strictly in your resume—replacing static resume links with an engaging conversational experience.

---

## Features

- **ChatGPT-Style Interface**: Clean, centered conversational UI with a collapsible side panel.
- **New Chat & Conversation History**: Start multiple recruiter Q&A sessions and switch between them seamlessly.
- **Download Resume (PDF)**: One-click cross-origin PDF download of your original resume (`my_resume.pdf`).
- **Resume-Grounded AI Q&A**: Powered by FastAPI + Groq (`openai/gpt-oss-120b`), parsing your PDF resume into structured JSON and answering questions without hallucination.
- **Interactive Welcome Screen**: Suggested recruiter prompts to get conversations started immediately.

---

## Tech Stack

- **Backend**: Python, FastAPI, Uvicorn, Groq SDK, Pydantic, `pypdf`, `python-dotenv`
- **Frontend**: React, Vite, CSS3

---

## Project Structure

```text
AIFolio/
├── backend/
│   ├── main.py              # FastAPI app, PDF parser, Groq AI chat & download endpoints
│   ├── my_resume.pdf        # Candidate resume PDF
│   ├── requirements.txt     # Python dependencies for Render deployment
│   └── .gitignore
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # ChatGPT-style UI, New Chat sidebar, PDF download handler
│   │   ├── index.css        # Dark theme & responsive layout styles
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vercel.json          # Vercel SPA rewrite configuration
├── .gitignore
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Health check (`{"message": "AIFolio Backend API"}`) |
| `GET` | `/resume` | Returns parsed structured resume JSON |
| `GET` | `/resume/download` | Downloads the original `my_resume.pdf` as `application/pdf` |
| `POST` | `/chat` | Accepts `{"question": "..."}` and returns `{"answer": "..."}` |

---

## Running Locally

### 1. Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file inside `backend/`:

```env
GROQ_API_KEY=your_groq_api_key_here
```

Start the backend server:

```bash
python -m uvicorn main:app --reload --port 8000
```

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173/** in your browser.

---

## Deployment

### Backend on Render

1. Create a new **Web Service** on [Render](https://render.com/) connected to this repository.
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to:
   ```bash
   pip install -r requirements.txt
   ```
4. Set **Start Command** to:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port $PORT
   ```
5. Add environment variable:
   - `GROQ_API_KEY` = your Groq API key.

### Frontend on Vercel

1. Import this repository into [Vercel](https://vercel.com/).
2. Set **Root Directory** to `frontend`.
3. Add environment variable:
   - `VITE_API_URL` = your deployed Render backend URL (e.g., `https://your-aifolio-backend.onrender.com`).
4. Deploy.
