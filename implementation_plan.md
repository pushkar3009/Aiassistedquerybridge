# Implementation Plan - Query Bridge (MERN Stack + Tailwind CSS + AI Agents)

Query Bridge is a MERN-stack web application designed to help users translate natural/native language queries (e.g. English, Hindi, Spanish, French, etc.) into SQL queries using specialized AI agents. It features voice input, interactive schema management, an AI chatbot for SQL training and help, and a live query execution environment.

---

## User Review Required

Please review the open questions below and the proposed architecture. Once you approve, we will begin building the frontend and backend.

> [!IMPORTANT]
> **Tailwind CSS Version**: We plan to use Tailwind CSS v3 (using Vite + PostCSS) for high stability and compatibility with React UI component libraries. Please let us know if you prefer v4.
> 
> **AI Provider & Keys**: We will set up the backend to support both **Gemini API** (recommended for its free tier and performance) and **OpenAI API**. Users will be able to provide their API keys via a backend `.env` file or directly in the frontend Settings panel (saved securely in local storage).
>
> **Interactive Database Execution**: To make this project outstanding, we plan to implement a live SQL execution engine using an in-memory SQLite database loaded with sample datasets (e.g., E-Commerce, Company HR, University). When the AI generates SQL, the app can run it immediately and display the results in a beautiful, interactive data table.

---

## Open Questions

1. **Tailwind Version**: Would you like us to proceed with Tailwind CSS v3 or v4?
2. **Database Support**: Would you like the backend to support connecting to real databases (MySQL, PostgreSQL) in addition to the local SQLite sandboxes?
3. **Agent Structure**: We plan to use a two-agent architecture:
   - **Schema & Query Agent**: Translates the user's native language request into a clean SQL query using the selected database schema.
   - **Explainer & Optimizer Agent**: Explains the generated SQL query in the user's native language and recommends performance indexes or optimizations.
   Does this align with your vision?

---

## Proposed Changes

We will organize the repository into two main components:
1. `server/` (Node.js + Express backend with MongoDB for storing query history, schema layouts, and chat logs).
2. `client/` (React + Tailwind CSS frontend with a dark-mode glassmorphic design, speech recognition, and interactive SQL terminal).

---

### Component 1: Backend (`server/`)

This handles user queries, chat history, schema profiles, API requests to LLM providers (Gemini/OpenAI), and database connection tests.

#### [NEW] [package.json](file:///c:/Users/Pushkar/Desktop/pp/server/package.json)
- Setup dependencies: `express`, `mongoose`, `cors`, `dotenv`, `sqlite3` or `sql.js` (for backend SQLite support), `@google/generative-ai`, `openai`, `nodemon`.

#### [NEW] [server.js](file:///c:/Users/Pushkar/Desktop/pp/server/server.js)
- Entry point initializing Express, middleware (CORS, JSON parser), database connection, and routing.

#### [NEW] [.env](file:///c:/Users/Pushkar/Desktop/pp/server/.env)
- Environment variables: `PORT`, `MONGO_URI`, `GEMINI_API_KEY`, `OPENAI_API_KEY`.

#### [NEW] [config/db.js](file:///c:/Users/Pushkar/Desktop/pp/server/config/db.js)
- MongoDB connection using Mongoose.

#### [NEW] [models/Schema.js](file:///c:/Users/Pushkar/Desktop/pp/server/models/Schema.js)
- Schema database model for storing table schemas, field mappings, and descriptions.

#### [NEW] [models/History.js](file:///c:/Users/Pushkar/Desktop/pp/server/models/History.js)
- Database model for storing query conversion history, performance ratings, and execution logs.

#### [NEW] [models/Chat.js](file:///c:/Users/Pushkar/Desktop/pp/server/models/Chat.js)
- Database model to save user conversation logs with the AI Chatbot.

#### [NEW] [routes/queryRoutes.js](file:///c:/Users/Pushkar/Desktop/pp/server/routes/queryRoutes.js)
- Route for handling native query translation to SQL, database execution, and query explanations.

#### [NEW] [routes/schemaRoutes.js](file:///c:/Users/Pushkar/Desktop/pp/server/routes/schemaRoutes.js)
- Routes for managing schemas (creating, updating, deleting custom table layouts).

#### [NEW] [routes/chatRoutes.js](file:///c:/Users/Pushkar/Desktop/pp/server/routes/chatRoutes.js)
- Routes for interacting with the AI SQL assistant chatbot.

#### [NEW] [controllers/agentController.js](file:///c:/Users/Pushkar/Desktop/pp/server/controllers/agentController.js)
- Implements the AI Agent logic (prompt engineering, parsing, schema inclusion, multi-language support, and SQL optimization).

---

### Component 2: Frontend (`client/`)

Vite-based React application styled with premium dark mode, glassmorphic card layouts, animations, real-time voice speech recognition, and custom visualizations.

#### [NEW] [package.json](file:///c:/Users/Pushkar/Desktop/pp/client/package.json)
- Setup dependencies: `react`, `react-dom`, `lucide-react` (icons), `framer-motion` (animations), `tailwindcss`, `postcss`, `autoprefixer`, `axios`.

#### [NEW] [tailwind.config.js](file:///c:/Users/Pushkar/Desktop/pp/client/tailwind.config.js)
- Custom tailwind setup defining modern font families (Outfit/Inter), neon gradient schemes, and card-backdrop styling.

#### [NEW] [src/index.css](file:///c:/Users/Pushkar/Desktop/pp/client/src/index.css)
- Global stylesheet featuring glassmorphic animations, scrolling scrollbars, and customized typography.

#### [NEW] [src/components/Header.jsx](file:///c:/Users/Pushkar/Desktop/pp/client/src/components/Header.jsx)
- Navigation bar containing project branding, active database selected, and API key settings dropdown.

#### [NEW] [src/components/SchemaManager.jsx](file:///c:/Users/Pushkar/Desktop/pp/client/src/components/SchemaManager.jsx)
- Interactive sidebar or panel where users can view tables, fields, or add custom schemas.

#### [NEW] [src/components/QueryInput.jsx](file:///c:/Users/Pushkar/Desktop/pp/client/src/components/QueryInput.jsx)
- Natural language text area with built-in voice input microphone toggles, language selectors (English, Hindi, Spanish, etc.), and clear triggers.

#### [NEW] [src/components/SQLViewer.jsx](file:///c:/Users/Pushkar/Desktop/pp/client/src/components/SQLViewer.jsx)
- Monaco-style code viewer (using custom syntax highlighter or standard formatted textarea) showing generated SQL, explanation, and options to copy or execute.

#### [NEW] [src/components/ResultDisplay.jsx](file:///c:/Users/Pushkar/Desktop/pp/client/src/components/ResultDisplay.jsx)
- Visual data grid showing output rows of executed SQL queries, execution time, and potential errors.

#### [NEW] [src/components/Chatbot.jsx](file:///c:/Users/Pushkar/Desktop/pp/client/src/components/Chatbot.jsx)
- Overlay/expandable chat widget for talking directly to the AI agent to ask SQL questions, request help, or debug.

---

## Verification Plan

### Automated & Manual Verification
- **Functional Testing**: Test native speech conversion (Hindi, English, Spanish) to text using the browser Web Speech API.
- **Agent Output Testing**: Verify that the generated SQL correctly references the selected database schema and runs without syntax errors.
- **SQL Execution**: Execute generated queries against mock databases (SQLite) and verify correct tabular output.
- **Responsive Layout**: Verify readability and UI structure on desktop, tablet, and mobile views.
