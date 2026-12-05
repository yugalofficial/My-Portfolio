# Yugal — AI Engineer, Product Builder & Full-Stack Developer

Personal portfolio, technical case-study showcase, interactive AI engineering lab, and inquiry platform designed and built by **Yugal** ([LinkedIn](https://linkedin.com/in/yugalofficial) · [GitHub](https://github.com/YugalOfficial)).

## Overview

This portfolio presents Yugal's engineering work across Generative AI, Retrieval-Augmented Generation (RAG), full-stack web engineering, and AI-assisted product development.

### Key Capabilities

- **Editorial Portfolio & Case Study Engine**: Dedicated 19-part technical case studies for four verified projects (*AI-Powered Environmental Intelligence Platform*, *MediChat RAG Assistant*, *Campus Connect*, and *Smart Hospital Bed Tracker*), complete with interactive architecture diagrams and verified GitHub repository links.
- **Yugal's Lab (Interactive AI Playground + Ideas Directory)**:
  - **AI Idea-to-MVP Architect**: Live server-side LLM workflow turning a founder's problem statement into a structured MVP architecture, stack recommendation, phased scope, and risk assessment.
  - **Document RAG Pipeline Explorer**: Transparent client/server chunking and lexical-semantic scoring inspector paired with citation-grounded synthesis.
  - **Ideas & Experiments Directory**: Filterable concepts and prototypes clearly separated from shipped work, managed dynamically without code rebuilds.
- **Validated Inquiry & Consultation System**: Accessible contact form with client and server validation, honeypot spam protection, rate limiting, and persistent backend storage.
- **Secured Admin Console**: Role-protected management interface for reviewing inquiries, publishing or editing Ideas Lab entries, and updating availability status.
- **SEO & International Positioning**: Structured Schema.org `Person` & `WebSite` JSON-LD, OpenGraph/Twitter metadata, `robots.txt`, and `sitemap.xml`.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion, Lucide Icons
- **Backend**: Node.js, Express, TypeScript (`tsx`)
- **AI Integration**: `@google/genai` (server-side proxy routes only)
- **Persistence**: File-backed JSON data store (`data/store.json`), cleanly structured for easy migration to Firestore or PostgreSQL

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in values as needed:

   ```bash
   cp .env.example .env
   ```

   - `GEMINI_API_KEY`: Required for the live AI tools inside Yugal's Lab.
   - `ADMIN_PASSCODE`: Optional passcode for `/#admin`. If left blank, the console provides a secure one-time first-run setup flow.
   - `VITE_BOOKING_URL`: Optional scheduling link (e.g., Calendly or Cal.com) for the *Schedule a Call* button.

3. **Run development server**

   ```bash
   npm run dev
   ```

   Opens on `http://localhost:3000`.

4. **Run unit tests & typecheck**

   ```bash
   npx tsx --test src/utils/portfolioLogic.test.ts
   npm run lint
   ```

5. **Production build & launch**

   ```bash
   npm run build
   npm start
   ```

## Author & Credits

Designed, engineered, and maintained by **Yugal**.

- LinkedIn: [linkedin.com/in/yugalofficial](https://linkedin.com/in/yugalofficial)
- GitHub: [github.com/YugalOfficial](https://github.com/YugalOfficial)
- Email: yugalna28@gmail.com
