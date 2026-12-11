# Lakshya Kumar Singh — AI & Agentic Systems Portfolio

A multi-page, scroll-responsive Next.js portfolio featuring a Neo-Brutalist sketchbook UI (`motion/react` + Tailwind CSS) and a live, grounded AI Digital Twin & Job Description Matcher powered by Groq (`groq-sdk`).

## Key Features

- **Grounded AI Digital Twin (`/twin`):** Multi-stage Groq prompt chain with prompt-injection guardrails, dynamic starter prompt ranking, conversational Q&A mode, and honest Job Description compatibility scoring.
- **Dynamic Document Knowledge Loader (`src/lib/knowledge-loader.ts`):** Automatically parses `public/Resume.pdf` (and supports optional `.pdf`, `.docx`, `.md`, or `.txt` files) with timestamp-based in-memory caching so resume updates reflect immediately.
- **Interactive Multi-Page Architecture:** Dedicated routes for Home (`/`), AI Twin (`/twin`), Builds & Agent Architecture (`/builds`), and Experience & Stack (`/experience`).

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & Motion:** Tailwind CSS, Motion (`motion/react`), Lucide Icons
- **AI & Document Parsing:** Groq SDK (`groq-sdk`), `pdf-parse`, `mammoth`

## Local Setup Instructions

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the root directory with your Groq API key:
   ```env
   GROQ_API_KEY=your_groq_api_key
   ```
3. Place your unified resume at `public/Resume.pdf` (and optional extra reference documents inside `/knowledge` if desired).
4. Start the development server and open `http://localhost:3000`:
   ```bash
   npm run dev
   ```

## Contact

- **Email:** [lakshyasingh0806@gmail.com](mailto:lakshyasingh0806@gmail.com)
