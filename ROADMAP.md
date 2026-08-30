# 4-Week AI Engineering Roadmap (TypeScript)

> **Starting point:** You've built RAG, ReAct agents, tool calling, and structured outputs from scratch.
> **End goal:** Framework-fluent AI engineer with 2 portfolio projects, ready to interview.
> **Daily commitment:** 5 hours/day (split into 2 focused blocks with a break)

> [!TIP]
> **Daily Structure (Protect Your Energy)**
> - **Block 1 (2.5 hrs, morning):** Learn new concepts + guided exercises
> - **30 min break:** Walk, eat, no screens
> - **Block 2 (2.5 hrs, afternoon):** Build / apply what you learned
> - **After 5 hrs:** STOP. No guilt. You earned your rest.

---

## Week 1: Vercel AI SDK + Modern AI Patterns

**Goal:** Master the industry-standard TS AI toolkit. Rebuild what you know using proper frameworks, then go beyond.

### Day 1: Vercel AI SDK Foundations
- **Learn (2.5 hrs):**
  - Read [AI SDK Overview](https://ai-sdk.dev/docs/introduction)
  - Read [Generating Text](https://ai-sdk.dev/docs/ai-sdk-core/generating-text)
  - Read [Generating Structured Data](https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data)
  - Understand: `generateText()`, `streamText()`, `generateObject()`, provider system
- **Build (2.5 hrs):**
  - Create a new project: `ai-sdk-101/`
  - Install `ai`, `@ai-sdk/google` (use your existing Gemini key)
  - Rebuild your first LLM call using `generateText()`
  - Rebuild your structured output using `generateObject()` with Zod
  - **Deliverable:** Working script that generates a typed JSON response

### Day 2: Tool Calling with Vercel AI SDK
- **Learn (2.5 hrs):**
  - Read [Tool Calling](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling)
  - Read [Multi-Step Tool Calls (Agents)](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling#multi-step-calls)
  - Key concept: `maxSteps` — how the SDK automates your `while` loop
- **Build (2.5 hrs):**
  - Rebuild your `terminal-agent` tools (`readFile`, `listFiles`, `searchFiles`) using the Vercel AI SDK `tool()` helper
  - Use `maxSteps: 10` instead of your manual `while` loop
  - Compare: How many lines of code did you save vs your hand-written version?
  - **Deliverable:** Terminal agent rebuilt with ~50% less code

### Day 3: Streaming + Chat UI Basics
- **Learn (2.5 hrs):**
  - Read [Streaming](https://ai-sdk.dev/docs/ai-sdk-core/streaming)
  - Read [useChat hook](https://ai-sdk.dev/docs/ai-sdk-ui/chatbot)
  - Understand: Why streaming matters for UX (token-by-token vs waiting 10 seconds)
- **Build (2.5 hrs):**
  - Create a simple Next.js app with a chat interface
  - Wire up `streamText()` on the backend API route
  - Use `useChat()` on the frontend for real-time streaming
  - **Deliverable:** A working chat UI that streams responses in real-time

### Day 4: RAG with Vercel AI SDK
- **Learn (2.5 hrs):**
  - Read [RAG Guide](https://ai-sdk.dev/docs/guides/rag-chatbot)
  - Compare: How does the SDK approach differ from your hand-built version?
  - Understand: How embedding + retrieval plugs into the `generateText` pipeline
- **Build (2.5 hrs):**
  - Rebuild your RAG pipeline using the Vercel AI SDK patterns
  - Use `embed()` and `embedMany()` from the SDK
  - Connect it to your existing `project-guide.md` sample doc
  - **Deliverable:** RAG chatbot rebuilt with framework patterns

### Day 5: Combine Everything — AI Chat with RAG + Tools
- **Build (5 hrs — full build day):**
  - Combine Day 3's chat UI + Day 4's RAG + Day 2's tools
  - Build a single app where the user can:
    - Chat with a document (RAG)
    - Ask the agent to read/list files (tools)
    - Get streamed responses in a clean UI
  - **Deliverable:** Your first integrated AI app

### Day 6-7: REST + Light Review
- Review what you built during the week
- Clean up code, add comments
- If energy permits: write a short `README.md` for the project
- **Primary goal: Recharge**

---

## Week 2: LangGraph.js + Stateful Agent Workflows

**Goal:** Graduate from simple loops to production-grade agent architectures with state, branching, and persistence.

### Day 8: LangGraph.js Foundations
- **Learn (2.5 hrs):**
  - Read [LangGraph.js Quickstart](https://langchain-ai.github.io/langgraphjs/tutorials/quickstart/)
  - Core concepts: `StateGraph`, `StateAnnotation`, nodes, edges, `START`, `END`
  - Understand: Why a graph is more powerful than a `while` loop
- **Build (2.5 hrs):**
  - Create a new project: `langgraph-101/`
  - Build your first simple graph: `START → LLM Node → Tool Node → END`
  - **Deliverable:** A basic LangGraph agent that calls one tool

### Day 9: Conditional Edges + Routing
- **Learn (2.5 hrs):**
  - Read [Conditional Edges](https://langchain-ai.github.io/langgraphjs/how-tos/branching/)
  - Understand: How `addConditionalEdges` lets the LLM decide which node to visit next
  - Concept: The agent can now LOOP (call tools repeatedly) or EXIT (give final answer)
- **Build (2.5 hrs):**
  - Build a ReAct agent as a graph with conditional routing:
    - Node 1: LLM decides (tool call or final answer?)
    - Node 2: Execute tool
    - Edge: If tool_call → loop back to Node 1. If done → END.
  - **Deliverable:** ReAct agent as a proper state graph

### Day 10: Persistence + Checkpointing
- **Learn (2.5 hrs):**
  - Read [Persistence](https://langchain-ai.github.io/langgraphjs/how-tos/persistence/)
  - Understand: `MemorySaver` — saving agent state after every step
  - Concept: Why this matters (resume after crashes, multi-turn conversations, debugging)
- **Build (2.5 hrs):**
  - Add `MemorySaver` to your Day 9 agent
  - Demonstrate: Run agent, kill the process, restart, and resume from where it left off
  - **Deliverable:** A persistent agent that survives restarts

### Day 11: Human-in-the-Loop
- **Learn (2.5 hrs):**
  - Read [Human-in-the-Loop](https://langchain-ai.github.io/langgraphjs/how-tos/human_in_the_loop/)
  - Understand: `interrupt()` — pausing the graph to wait for human approval
  - Real-world use: "The agent wants to delete a file. Approve? [Y/N]"
- **Build (2.5 hrs):**
  - Add a confirmation step to your agent: Before executing dangerous tools (`writeFile`, `deleteFile`), pause and ask the user for approval via terminal input
  - **Deliverable:** Agent that asks permission before risky actions

### Day 12: Multi-Agent Architecture
- **Learn (2.5 hrs):**
  - Read [Multi-Agent Systems](https://langchain-ai.github.io/langgraphjs/tutorials/multi_agent/)
  - Understand: Supervisor pattern (one "boss" agent delegates to specialist "worker" agents)
  - Concept: Why splitting tasks across agents improves reliability
- **Build (2.5 hrs):**
  - Build a 2-agent system:
    - **Supervisor Agent:** Receives user request, decides which worker to delegate to
    - **Researcher Agent:** Has web search / RAG tools
    - **Writer Agent:** Takes research output and writes a formatted report
  - **Deliverable:** Multi-agent system with supervisor routing

### Day 13-14: REST + Consolidation
- Review Week 2's work, clean up code
- Compare: Your hand-built `while` loop agent vs LangGraph version
- Write down 3 things you learned that surprised you

---

## Week 3: Portfolio Project #1 — "DocuMind"

**Goal:** Build a real, deployable, portfolio-worthy project from scratch. This is what goes on your resume and GitHub.

### Project: "DocuMind" — AI Documentation Assistant
> A web app where users upload markdown/text docs, and an AI agent can answer questions, search across documents, generate summaries, and write new documentation — all with streaming UI and human approval for write operations.

### Day 15: Architecture + Project Setup
- **Tasks (5 hrs):**
  - Design the architecture:
    - Next.js frontend (chat UI with streaming)
    - API routes (Vercel AI SDK)
    - Backend agent (LangGraph.js state graph)
    - Vector store (in-memory or SQLite-based for simplicity)
  - Initialize the project, install dependencies
  - Set up the folder structure
  - **Deliverable:** Clean project scaffold with architecture diagram

### Day 16: Document Ingestion Pipeline
- **Tasks (5 hrs):**
  - Build the upload endpoint (accept `.md` and `.txt` files)
  - Chunk documents using your heading-based + overlap strategy
  - Embed chunks and store them (can use a simple JSON file or SQLite)
  - **Deliverable:** Upload a doc → it gets chunked, embedded, and stored

### Day 17: Agent Graph + RAG Tool
- **Tasks (5 hrs):**
  - Build the LangGraph agent with these tools:
    - `searchDocs` — semantic search across uploaded documents
    - `summarizeDoc` — generate a summary of a specific document
    - `writeDoc` — create a new markdown file (with human approval via `interrupt`)
  - Wire RAG retrieval as a tool inside the graph
  - **Deliverable:** Working agent that can search, summarize, and write docs

### Day 18: Chat UI + Streaming
- **Tasks (5 hrs):**
  - Build the frontend chat interface with `useChat()`
  - Stream agent responses token-by-token
  - Display tool call activity (show the user "Searching documents..." while agent works)
  - Handle the human-in-the-loop approval UI (show a confirm button when agent wants to write)
  - **Deliverable:** Polished chat UI with real-time streaming and tool visibility

### Day 19: Polish + Edge Cases
- **Tasks (5 hrs):**
  - Handle error states (empty uploads, failed embeddings, API errors)
  - Add loading states and empty states
  - Write the `README.md`:
    - What it does (2 sentences)
    - Architecture diagram
    - Tech stack
    - How to run locally
    - A GIF or screenshot of it working
  - **Deliverable:** Production-quality README

### Day 20-21: REST + Deploy
- Deploy to Vercel (or just record a demo video if deploying is complex)
- Push to GitHub with clean commit history
- **This project is now portfolio-ready**

---

## Week 4: Portfolio Project #2 + Interview Prep

**Goal:** Build a second, different project to show range. Prepare to talk about your work in interviews.

### Project: "CodeReview Agent" — AI Code Reviewer
> A CLI tool that takes a GitHub PR URL (or local diff), analyzes the code changes, identifies bugs/improvements, and outputs a structured review with severity ratings.

### Day 22: Project Setup + Git Diff Parsing
- **Tasks (5 hrs):**
  - Set up the CLI project with `commander` or plain `process.argv`
  - Parse `git diff` output into structured chunks (file-by-file)
  - **Deliverable:** CLI that reads a diff and splits it into reviewable chunks

### Day 23: Review Agent with Structured Output
- **Tasks (5 hrs):**
  - Build the review agent using Vercel AI SDK
  - Define a Zod schema for review output:
    ```typescript
    { file: string, line: number, severity: "critical" | "warning" | "suggestion",
      issue: string, fix: string }
    ```
  - Feed each diff chunk to the agent, collect structured reviews
  - **Deliverable:** Agent that outputs typed code review objects

### Day 24: Multi-File Analysis + Summary
- **Tasks (5 hrs):**
  - Handle multi-file PRs (analyze each file, then generate an overall summary)
  - Add a "risk score" for the overall PR
  - Format output as a clean markdown report
  - **Deliverable:** Full PR review with per-file issues + overall summary

### Day 25: Polish + README + Deploy
- **Tasks (5 hrs):**
  - Handle edge cases (binary files, huge diffs, empty PRs)
  - Write a sharp README with usage examples
  - Publish to npm (optional) or just push to GitHub
  - **Deliverable:** Second portfolio project complete

### Day 26: Interview Prep — Talk About Your Work
- **Tasks (5 hrs):**
  - Write down answers to these questions:
    1. "What is RAG and how does it work?" (You built it from scratch — explain the pipeline)
    2. "What's the difference between an agent and a chain?" (Your `while` loop vs LangGraph)
    3. "How do you handle hallucinations?" (Prompt guardrails, rerankers, thresholds)
    4. "What's the difference between LangChain and LangGraph?" (Toolbox vs blueprint)
    5. "Walk me through a project you built" (DocuMind or CodeReview Agent)
  - Practice explaining each project in under 2 minutes
  - **Deliverable:** Written interview prep doc

### Day 27-28: Share Your Work + REST
- Post about your projects on LinkedIn / Twitter / Reddit
- Share 1-2 technical insights you learned
- **Celebrate. You just completed a 4-week AI engineering sprint.**

---

## Ground Rules (Non-Negotiable)

1. **5 hours max per day.** After that, close the laptop. Walk. Eat. Breathe.
2. **Bad days exist.** If you can only do 1 hour, do 1 hour. Don't skip entirely.
3. **Don't compare yourself to Twitter AI influencers.** They're showing highlights, not reality.
4. **Ask for help.** Come back to this chat anytime you're stuck or confused.
