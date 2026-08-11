# MediMate AI - System Architecture

This document describes the high-level system architecture and data flows for the **MediMate AI** platform.

## High-Level Architecture Diagram

```mermaid
graph TB
    subgraph Client-Side (Frontend)
        A[React Web App] -->|HTTPS REST| B[Express API Gateway]
        A -->|SSE / WebSockets| B
    end

    subgraph Server-Side (Backend)
        B -->|Middleware / Routing| C[API Router]
        C -->|Authentication| D[Auth Middleware / JWT / Firebase]
        C -->|Business Logic| E[Controllers]
        E -->|ORMs & Queries| F[Prisma client]
        E -->|Local OCR Engine| G[Tesseract.js]
        E -->|AI Integration| H[Gemini AI Node Client]
    end

    subgraph Data Tier (Database)
        F --> I[(PostgreSQL DB / SQLite Fallback)]
    end
```

## Key Components

1. **Vite React SPA (Frontend)**
   - Built with **React 18** and **TypeScript** for type safety and component structuring.
   - Styled using **Tailwind CSS** to achieve a premium healthcare theme (glassmorphism dashboard, clear micro-interactions, responsive styling for mobile).
   - Data visualization utilizes **Recharts** to plot medication adherence trends.
   - State management is handled through native **React Context API** (for user auth state, global theme state, and active reminder alerts).

2. **Express Server (Backend)**
   - Built with **Node.js** and **Express.js**.
   - Structured as a modular RESTful API divided into controllers, routes, and services.
   - Integrated with **Prisma ORM** for clean object-relational mapping.

3. **OCR Processing Engine**
   - Utilizes **Tesseract.js** to process uploaded prescription images.
   - Runs locally in the Node environment (no cloud subscription key required), performing text recognition, extracting keywords (medicine names, instructions), and sending structured JSON back to the client.

4. **AI Healthcare Advisor**
   - Integrates with the **Gemini Developer API** (`@google/generative-ai`) to answer medication-related questions and analyze interaction warnings.
   - Features a fail-safe fallback mechanism: if the Gemini API key is missing from environment configurations, a rule-based mock advisor generates responses, ensuring absolute stability.

5. **Authentication Flow**
   - Uses a standard email/password flow with hashed passwords (bcrypt) and custom JSON Web Tokens (JWT).
   - Supports Google authentication flow by verifying Firebase Auth tokens.

6. **Smart Notifications & Alarms**
   - Uses real-time client-side scheduling for instant browser push and audio-visual alarm alarms.
   - Integrates a notification status tracker on the backend to synchronize intake histories when doses are marked as taken or skipped.
