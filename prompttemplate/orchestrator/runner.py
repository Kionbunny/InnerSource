from __future__ import annotations

"""Optional multi-iteration runner that explicitly re-invokes the graph while bumping loop_count.

This is useful if you want deterministic loop control in a simple script without checkpointers.
"""

from pathlib import Path
import json

from .llm import build_llm
from .graph import build_graph
from .io_utils import make_run_dir, write_artifact


def run(idea: str, tech_stack: str = "", max_loops: int = 2) -> dict:
    run_dir = make_run_dir()
    llm = build_llm()
    graph = build_graph(llm=llm, prompt_root=str(Path(__file__).resolve().parent.parent / "prompt-library"))

    state = {
        "idea": idea,
        "tech_stack": tech_stack,
        "loop_count": 0,
        "max_loops": max_loops,
        "run_dir": run_dir,
    }

    while True:
        result = graph.invoke(state)
        defects = result.get("defect_list", []) or []
        if not defects:
            write_artifact(run_dir, "00_final_state.json", json.dumps(result, indent=2))
            return result

        if int(state.get("loop_count", 0)) >= max_loops:
            write_artifact(run_dir, "00_final_state.json", json.dumps(result, indent=2))
            return result

        # Loop back: bump loop counter and feed back QA defect list into dev notes
        state = {
            **result,
            "loop_count": int(state.get("loop_count", 0)) + 1,
            "dev_notes": f"Fix these defects: {json.dumps(defects, indent=2)}",
            "run_dir": run_dir,
            "max_loops": max_loops,
        }
