# 📚 AI Engineering Master Notes & Interview Handbook

A comprehensive reference for production AI engineering patterns, TypeScript implementations, and interview preparation.

---

## 1. Core Definitions & Architectural Concepts

### Structured Outputs & Schema Enforcement
* **What is it?** Forcing a non-deterministic Large Language Model to return data that adheres to an exact schema (JSON) without markdown or natural language wrapping.
* **Why it matters:** Backend systems cannot safely parse raw LLM text using `JSON.parse()` without risking `SyntaxError` crashes or `undefined` property access downstream.
* **Key Tool:** **Zod** (TypeScript-first schema validation with static type inference).

```typescript
import { z } from "zod";

export const ToolCallSchema = z.object({
  action: z.enum(["readFile", "writeFile", "replaceContent", "executeCommand"]),
  filePath: z.string().describe("Target file path relative to workspace root"),
  reasoning: z.string().describe("Why this action is being taken"),
});

export type ToolCall = z.infer<typeof ToolCallSchema>;
```

---

### Surgical File Patching (Search-and-Replace Pattern)
* **What is it?** A file modification technique where the AI sends the exact existing snippet (`targetContent`) and the replacement snippet (`replacementContent`), instead of rewriting the entire file.
* **Why it's better than whole-file overwriting:**
  1. **Token Economy:** Consumes ~50-100 tokens per edit instead of 2,000-8,000 tokens for full-file generation.
  2. **Zero Truncation Risk:** Eliminates model output token limit cutoffs midway through large files.
  3. **Preservation:** Prevents the model from hallucinating away existing imports, comments, or helper functions.
* **Uniqueness Validation Trick:**
  ```typescript
  // Safely count occurrences without regex escaping errors
  const count = content.split(targetContent).length - 1;
  if (count !== 1) {
    throw new Error(`Target content matched ${count} times. Must match exactly once.`);
  }
  ```

---

### Command Execution Sandboxing
* **What is it?** Safely running terminal/shell commands spawned by an autonomous agent.
* **The Three Non-Negotiable Production Guardrails:**
  1. **Timeouts:** Hard kill after $N$ milliseconds (e.g., 30,000ms) to avoid hanging on servers or interactive `stdin` prompts.
  2. **Directory Jailing:** Restricting `cwd` to the project root and blocking dangerous commands (`rm -rf /`, `sudo`, `mkfs`, fork bombs).
  3. **Tail Truncation:** Retaining only the **last 100-200 lines** (the tail) of stdout/stderr. Compilers (`tsc`), test runners (`vitest`, `jest`), and runtime stack traces place the critical failure messages at the very end of the output.

```typescript
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function runSafeCommand(command: string, cwd: string, timeoutMs = 30000) {
  // 1. Blacklist Check
  const BLOCKED = [/rm\s+-rf\s+\//, /sudo/, /:\(\)\{\s*:\|:&\s*\};:/];
  if (BLOCKED.some((re) => re.test(command))) {
    return { success: false, error: "Command blocked by security policy." };
  }

  try {
    const { stdout, stderr } = await execAsync(command, { cwd, timeout: timeoutMs });
    return { success: true, output: truncateTail(stdout || stderr, 150) };
  } catch (err: any) {
    return { success: false, error: truncateTail(err.message, 150) };
  }
}

function truncateTail(text: string, maxLines = 150): string {
  const lines = text.split("\n");
  if (lines.length <= maxLines) return text;
  return `[... ${lines.length - maxLines} lines truncated ...]\n` + lines.slice(-maxLines).join("\n");
}
```

---

## 🎯 AI Engineering Interview Prep: High-Frequency Questions

### Q1: Why can't we just use regular expressions or `JSON.parse()` to handle LLM responses?
**Answer:**
1. LLMs are trained to be conversational; they frequently prepend pleasantries (*"Here is the JSON you requested:"*) and enclose code in markdown blocks (` ```json `), which throws a `SyntaxError` in `JSON.parse()`.
2. Even with regex extraction of the JSON block, LLMs can hallucinate keys or omit required fields (e.g., returning `{ "file": "..." }` instead of `{ "filePath": "..." }`).
3. Production systems require **runtime schema validation (like Zod)** coupled with model-level structured outputs (e.g., JSON schema constrained decoding or tool-calling modes) to guarantee type safety and deterministic execution.

### Q2: What is the difference between Zod validation and AI SDK Self-Correction?
**Answer:**
* **Zod** is purely a local runtime schema validator in Node.js. It evaluates a JavaScript object against a schema and throws a `ZodError` if validation fails. Zod has no connection to the LLM.
* **AI SDK Self-Correction** is an orchestration pattern. When Zod throws an error during output parsing, the SDK catches that error, appends it as a feedback message into the conversation history (e.g., *"Schema validation failed: property 'filePath' is required"*), and re-invokes the LLM to give it an opportunity to fix its own response.

### Q3: How do you prevent an autonomous coding agent from blowing up the context window during long-running tasks?
**Answer:**
1. **Surgical Tooling:** Use search-and-replace block edits and line-bounded reads (`startLine`/`endLine`) rather than dumping full files into the context.
2. **Output Truncation:** Cap tool outputs (terminal logs, file lists) to a maximum line/token count, preserving the tail for error logs.
3. **Context Pruning / Summarization:** Periodically compress older steps in the message history into a rolling system summary or drop intermediate tool outputs once their goal is achieved.
4. **Vector Search / RAG:** Offload file discovery to semantic search against a Vector DB instead of keeping directory trees in the prompt context.

### Q4: Why does token consumption grow quadratically ($O(N^2)$) in multi-step agents, and how do you mitigate it?
**Answer:**
* In standard multi-step loops (like ReAct or `generateText` with multi-step), every new step $k$ resends the entire accumulated conversation history ($Step_1 + Step_2 + \dots + Step_{k-1}$).
* Cumulative tokens across $N$ steps roughly equals $\sum_{k=1}^{N} k \times \text{step\_tokens} \approx \frac{N^2}{2} \times \text{avg\_tokens}$.
* **Mitigation:**
  1. **Tool Output Dropping:** Once a tool result has been consumed and acted on, strip the bulky raw payload from previous messages.
  2. **Sliding Window / Memory Summarization:** Summarize turns 1 to $N-3$ into a 200-token recap.
  3. **Ephemeral Working Memory:** Store large scratchpad data in temporary files on disk rather than directly in the chat message history.

### Q5: Why is string/regex blacklisting insufficient for securing AI agent bash tools?
**Answer:**
1. **Turing Completeness:** Shell environments are Turing complete. If an agent is blocked from running `cat .env`, it can achieve the exact same result using `node -e`, `python -c`, `awk`, `sed`, `perl`, `base64`, `xxd`, or writing a temporary bash script and executing it.
2. **The Correct Solutions:**
   - **Human-in-the-Loop (HITL):** Prompting the human for confirmation before running non-whitelisted or high-privilege commands.
   - **OS-Level Isolation:** Running agent execution inside isolated Docker containers, microVMs (Firecracker), or sandboxes (gVisor) without host mounts or environment secrets passed in.
   - **Secret Masking:** Ensuring sensitive tokens/keys are never placed in the filesystem accessible to the agent runtime.

### Q6: How do you prevent autonomous agents from falling into infinite loops or oscillating between alternating failures (ping-ponging)?
**Answer:**
1. **Action Fingerprinting:** Serialize each tool invocation into a deterministic hash `${toolName}:${JSON.stringify(input)}`.
2. **Frequency Counting:** Track signature frequencies in an in-memory execution cache; trip a circuit breaker if identical signatures exceed a threshold ($N \ge 3$).
3. **N-Gram Sequence Detection (Cycle Checking):** Check recent signature windows for alternating patterns (e.g., $S_{t} = S_{t-2}$ and $S_{t-1} = S_{t-3}$) to catch ping-pong cycles on step 4 instead of burning steps until step 6.
4. **Intervention Strategy:** When tripped, either inject a high-priority system feedback warning (*"You have repeated this action 3 times. Try a new approach."*) or pause for human intervention.



