from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from dotenv import load_dotenv

from .io_utils import make_run_dir, write_artifact
from .llm import build_llm

load_dotenv()


def _require_supported_python() -> None:
    if sys.version_info < (3, 10):
        exe = sys.executable
        project_python = Path.cwd() / ".venv" / "bin" / "python"
        if project_python.exists():
            suggested = f"{project_python} -m orchestrator.cli ..."
        else:
            suggested = "python3.11 -m orchestrator.cli ..."
        raise SystemExit(
            "Python 3.10+ is required for this project. "
            f"Current interpreter: {exe} ({sys.version.split()[0]}).\n"
            f"Run with a 3.10+ interpreter, e.g.: {suggested}"
        )


def _import_build_graph():
    try:
        from .graph import build_graph
        return build_graph
    except ModuleNotFoundError as exc:
        if exc.name == "langgraph":
            exe = sys.executable
            raise SystemExit(
                "Missing dependency: langgraph.\n"
                "Install dependencies in the same interpreter you use to run the CLI:\n"
                f"  {exe} -m pip install -r requirements.txt"
            )
        raise


def main():
    _require_supported_python()

    parser = argparse.ArgumentParser(description="LangGraph SDLC orchestrator (PM→Arch→Dev→QA)")
    parser.add_argument("--idea", required=True, help="Business idea / feature description")
    parser.add_argument("--tech_stack", default="", help="Tech stack constraints (e.g., React, Spring Boot, Postgres)")
    parser.add_argument("--max_loops", type=int, default=2, help="Max QA→Dev loop iterations")
    args = parser.parse_args()

    run_dir = make_run_dir()
    llm = build_llm()
    build_graph = _import_build_graph()

    graph = build_graph(llm=llm, prompt_root=str(Path(__file__).resolve().parent.parent / "prompt-library"))

    state = {
        "idea": args.idea,
        "tech_stack": args.tech_stack,
        "loop_count": 0,
        "max_loops": args.max_loops,
        "run_dir": run_dir,
    }

    result = graph.invoke(state)
    write_artifact(run_dir, "00_final_state.json", json.dumps(result, indent=2))

    print(f"Run complete. Artifacts written to: {run_dir}")
    defects = result.get("defect_list", []) or []
    if defects:
        print(f"Defects detected: {len(defects)} (see 10_test_plan.md / 11_coverage_gaps.md)")
    else:
        print("No defects detected by heuristic extraction.")


if __name__ == "__main__":
    main()
