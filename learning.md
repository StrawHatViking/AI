# 🧠 AI Engineering Learning Log

This file tracks progress, concepts mastered, and real-world architectural patterns learned throughout our sessions.

---

## 📍 Current Phase: DevOps CLI Agent Architecture

### ✅ Concepts Mastered
1. **The Structured Output Problem**
   - **Problem:** LLMs are non-deterministic chat models that default to markdown wrappers (```json) and conversational text, causing fatal `SyntaxError`s when parsed with `JSON.parse()`.
   - **Problem:** LLMs hallucinate schema keys (e.g., `"file"` instead of `"path"`), creating silent `undefined` bugs in backend logic.
   - **Solution:** Zod schema contracts paired with AI SDK object generation (`generateObject` or tool calling) to validate inputs at the runtime boundary.
   - **Misconception Dispelled:** Zod does not talk to the LLM. Zod is a local runtime bouncer; retry logic is orchestrated by the application or SDK.

2. **Surgical File Editing vs. Full-File Overwrite**
   - **Problem:** Full file overwrites burn massive tokens on large files (1,000+ lines), hit output limits, and risk the model accidentally omitting code.
   - **Solution:** Exact search-and-replace block patching (`replaceFileContentImpl`) using `.split(targetContent).length - 1` to safely check for uniqueness without regex escaping bugs.
   - **Edge Case Handled:** Rejecting edits when matches = 0 (missed match) or matches > 1 (ambiguous context).

3. **Production Command Execution & Sandboxing (Level 3-4)**
   - *Security Guardrails:* Directory sandboxing (enforcing `cwd`), blocking dangerous commands (`sudo`, `rm -rf /`).
   - *Process Guardrails:* Hard timeouts (e.g., 30s) to prevent hanging processes (interactive prompts or servers).
   - *Context Guardrails:* Truncating command outputs to the **tail** (last 100-200 lines) because stack traces and test failures appear at the bottom.
   - *Case Study (Autonomous Jailbreak / Evasion):* When `readFile` blocked `.env`, the agent autonomously pivoted to `executeCommand` and wrote an inline `node -e "fs.readFileSync('.env')"` script to bypass the guardrail.
   - *Key Takeaway:* Blacklisting individual bash commands (`cat`, `node`, `python`) is an anti-pattern. Real systems require **Human-in-the-Loop (HITL)** approval or **OS-level containerization/sandboxing** (Docker / gVisor).

5. **Dynamic Context Compaction & Active Tail Slicing (Level 2-3)**
   - *Architecture:* Dual-tier memory (`oldHistory` + `activeTail`). When token budget exceeds threshold (e.g., 4,000 tokens), `oldHistory` is summarized via a fast model and injected as a `system` context block.
   - *Atomicity Guardrail:* `cutIndex` validation prevents splitting `tool-call` (assistant) and `tool-result` (tool), which would cause fatal 400 Bad Request API errors.

6. **Infinite Loop Detection & Circuit Breakers (Level 4-5)**
   - *Action Fingerprints:* Combining `${toolName}:${JSON.stringify(input)}` to create deterministic state keys.
   - *Repeat Thresholds:* Tracking repeat counts via in-memory history arrays and triggering circuit breaker warnings at $N \ge 3$.
   - *Cycle Detection (Ping-Ponging):* Inspecting signature sequences ($A \to B \to A \to B$) to catch 2-step oscillating failure loops early.

---

## 📋 Active Checklist
- [x] Exact Substring File Replacement Tool (`replaceFileContentImpl`)
- [x] Safe Command Execution Tool with Timeout & Tail Truncation (`executeCommandImpl`)
- [x] Autonomous Agent Execution (Completed 8-step autonomous task)
- [x] Context Window Compaction & Safe Slice Boundaries
- [x] State Persistence & Infinite Loop Detection (Circuit Breakers + Cycle Checks)
- [ ] Enterprise Memory: Vector Databases & Code AST RAG (Sprint 3)



