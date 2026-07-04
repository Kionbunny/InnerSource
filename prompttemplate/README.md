# LangGraph Multi-Agent Orchestrator (PM → Architect → Dev → QA)

Push-button SDLC automation using **LangGraph StateGraph** with:
- Shared state object
- Node-level retry policies
- QA→Dev loopback with max-iteration guard
- Prompt templates loaded from `prompt-library/`

Generated: 2026-02-22

## Quickstart

### 1) Install
```bash
python3.11 -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
python -m pip install -r requirements.txt
```

If your shell aliases `python` to a system interpreter, run commands with the explicit project interpreter:

```bash
.venv/bin/python -m pip install -r requirements.txt
```

### 2) Configure LLM (choose one)

Create a `.env` file in the project root (recommended), or export variables in your shell.

**Option A — OpenAI / compatible**
```bash
export OPENAI_API_KEY="..."
export MODEL_NAME="gpt-4.1-mini"
```

**Option B — Azure OpenAI (example)**
```bash
export AZURE_OPENAI_API_KEY="..."
export AZURE_OPENAI_ENDPOINT="https://<resource>.cognitiveservices.azure.com/"
export AZURE_OPENAI_DEPLOYMENT="<deployment_name>"
export AZURE_OPENAI_API_VERSION="2024-12-01-preview"
export MODEL_NAME="gpt-4"
```

By default, the CLI exits if no LLM credentials are configured.
For intentional dry runs, enable mock mode explicitly:

```bash
export ALLOW_MOCK_LLM=1
```

### 3) Run
```bash
.venv/bin/python -m orchestrator.cli --idea "Build a leave management system" --tech_stack "React, Node.js, PostgreSQL"
```

Outputs are written to `runs/<timestamp>/` as markdown artifacts.

## What it does

1. PM node generates PRD + RTM using templates under `prompt-library/01-prd/`.
2. Architect node generates architecture + ADRs + risk review using `prompt-library/03-design/`.
3. Developer node generates user stories (if missing), and an implementation plan.
4. QA node generates test plan and checks for coverage/defects.
5. If defects found, graph loops back to Developer (max loops configurable).

## Notes

- **Retry policies** are configured per-node via `RetryPolicy(...)`.
- Graph construction uses `StateGraph`, `add_node`, `add_edge`, `add_conditional_edges`, `compile()`.
- Azure/OpenAI runtime requires `langchain-openai` (already included in `requirements.txt`).

## Adding a New Prompt

✅ Step 1 — Add the Prompt File

Place it in the correct SDLC folder inside:

`prompt-library/`

Example:

```text
prompt-library/
  03-design/
        DES-05-performance-review.md
```

No code change yet.

✅ Step 2 — Register It in prompts.py

Open:

`orchestrator/prompts.py`

Add a loader method:

```python
def performance_review(self) -> str:
    return self.load("03-design/DES-05-performance-review.md")
```

This makes it programmatically accessible.

✅ Step 3 — Decide Where It Belongs in the Pipeline

You must answer:

| Is it… | Then modify |
|---|---|
| Additional logic inside an existing stage | Modify that node |
| A brand-new stage | Modify `graph.py` |
| A validation/gate | Modify conditional routing |
| A retry-critical node | Add retry policy |

✅ Step 4A — If It Belongs Inside an Existing Node

Example: Add performance review after architecture.

Open:

`orchestrator/nodes.py`

Modify `architect_node`:

```python
perf_prompt = prompts.performance_review().replace(
    "[PASTE ARCHITECTURE]", architecture
)

performance_review = llm.invoke(perf_prompt)

write_artifact(run_dir, "07_arch_performance_review.md", performance_review)
```

Add to returned state:

```python
return {
    **state,
    "architecture": architecture,
    "performance_review": performance_review,
}
```

Also update `OrchestratorState` in `orchestrator/state.py`:

```python
performance_review: str
```

✅ Step 4B — If It Is a Brand-New Stage (New Agent)

Example: Add Security Review Agent between Dev and QA.

1️⃣ Add new node in `orchestrator/nodes.py`

```python
def security_node(state: OrchestratorState, *, llm: Any, prompts: PromptLibrary):
    prompt = prompts.security_review().replace("[PASTE CODE]", state["code_skeleton"])
    result = llm.invoke(prompt)
    return {**state, "security_review": result}
```

2️⃣ Wire it in `orchestrator/graph.py`

Add node:

```python
builder.add_node("security", lambda s: security_node(s, llm=llm, prompts=prompts), retry_policy=default_retry)
```

Modify edges:

```python
builder.add_edge("dev", "security")
builder.add_edge("security", "qa")
```

✅ Step 5 — If It Changes Routing Logic

Update:

`def _route_after_qa(state):`

Or create a new conditional router.

Example:

```python
if state.get("security_defects"):
    return "dev"
```

✅ Step 6 — Update CLI or Runner (If Needed)

Only required if:

- You need new input arguments
- You change loop behavior
- You add new config flags

Otherwise no change required.

🔁 What You Do NOT Need to Modify

You do **not** need to modify:

- `orchestrator/llm.py`
- `orchestrator/io_utils.py`
- `.env`
- `requirements.txt`
- Retry policy (unless special handling is needed)

✅ Validate Changes

After wiring, validate by running:

```bash
.venv/bin/python -m orchestrator.cli --idea "Build a sample app" --tech_stack "React, Node.js, PostgreSQL"
```

Then confirm generated files in `runs/<timestamp>/` contain the expected prompt-driven output.
