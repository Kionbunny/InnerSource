from __future__ import annotations

from typing import Dict, Any, List
import re

from .state import OrchestratorState, Defect
from .io_utils import write_artifact
from .prompts import PromptLibrary


def _fill(template: str, mapping: Dict[str, str]) -> str:
    out = template
    for k, v in mapping.items():
        out = out.replace(k, v)
    return out


def _extract_defects(text: str) -> List[Defect]:
    # Lightweight heuristic: look for lines starting with [SEVERITY: ...]
    defects: List[Defect] = []
    pattern = re.compile(r"\[(?:SEVERITY|Severity):\s*(Critical|High|Medium|Low)\]\s*[-—]\s*(.*)")
    for line in text.splitlines():
        m = pattern.search(line)
        if m:
            defects.append({"severity": m.group(1), "title": m.group(2).strip(), "description": line.strip()})
    return defects


def pm_node(state: OrchestratorState, *, llm: Any, prompts: PromptLibrary) -> OrchestratorState:
    run_dir = state.get("run_dir") or "runs"

    prd_prompt = _fill(
        prompts.prd_full(),
        {
            "[PRODUCT NAME]": "(derive from idea)",
            "[1-2 SENTENCE PROBLEM STATEMENT]": state["idea"],
            "[PERSONAS]": "(to be defined)",
            "[GOAL]": "(to be defined)",
            "[STACK]": state.get("tech_stack", "(not specified)"),
        },
    )
    prd = llm.invoke(prd_prompt)

    gap_prompt = prompts.prd_gap().replace("[PASTE PRD HERE]", prd)
    gap_review = llm.invoke(gap_prompt)

    rtm_prompt = prompts.prd_rtm().replace("[PASTE PRD]", prd)
    rtm = llm.invoke(rtm_prompt)

    write_artifact(run_dir, "01_prd.md", prd)
    write_artifact(run_dir, "02_prd_gap_review.md", gap_review)
    write_artifact(run_dir, "03_rtm.md", rtm)

    return {**state, "prd": prd, "rtm": rtm, "pm_open_questions": []}


def architect_node(state: OrchestratorState, *, llm: Any, prompts: PromptLibrary) -> OrchestratorState:
    run_dir = state.get("run_dir") or "runs"
    prd = state.get("prd", "")

    arch_prompt = prompts.architecture_design().replace("[PASTE KEY NFRs AND FUNCTIONAL REQUIREMENTS]", prd)
    architecture = llm.invoke(arch_prompt)

    api_prompt = prompts.openapi_contract().replace("[FEATURE DESCRIPTION]", state.get("idea", ""))                                         .replace("[PASTE RELEVANT SCHEMA]", "(derive from PRD)")                                         .replace("[WHO CALLS THIS API — frontend, mobile, third parties]", "(derive from PRD)")
    api_contract = llm.invoke(api_prompt)

    risk_prompt = prompts.arch_risk_review().replace("[PASTE DESIGN DOCUMENT OR DIAGRAM]", architecture)
    arch_risks = llm.invoke(risk_prompt)

    write_artifact(run_dir, "04_architecture.md", architecture)
    write_artifact(run_dir, "05_openapi.md", api_contract)
    write_artifact(run_dir, "06_arch_risk_review.md", arch_risks)

    return {**state, "architecture": architecture, "api_contract": api_contract, "arch_risks": arch_risks, "adrs": "(see architecture output)"}


def developer_node(state: OrchestratorState, *, llm: Any, prompts: PromptLibrary) -> OrchestratorState:
    run_dir = state.get("run_dir") or "runs"
    prd = state.get("prd", "")

    stories_prompt = prompts.stories_from_prd().replace("[PASTE RELEVANT PRD SECTION]", prd)
    user_stories = llm.invoke(stories_prompt)

    impl_prompt = prompts.dev_implementation()        .replace("[LANGUAGE]", "(project language)")        .replace("[FRAMEWORK]", state.get("tech_stack", "(stack)") )        .replace("[PASTE RELATED FILES / INTERFACES]", "(none provided)")        .replace("[PASTE RELEVANT SCHEMA]", "(derive from PRD/OpenAPI)")        .replace("[FEATURE]", state.get("idea", ""))        .replace("[US-###]", "US-001")
    implementation_plan = llm.invoke(impl_prompt)

    # In many orgs, you’ll have a second pass that produces code skeletons/files.
    code_skeleton = """# Code Skeleton\n\n(Generated code would be placed here when connected to a repo/tooling.)\n"""

    write_artifact(run_dir, "07_user_stories.md", user_stories)
    write_artifact(run_dir, "08_implementation_plan.md", implementation_plan)
    write_artifact(run_dir, "09_code_skeleton.md", code_skeleton)

    return {**state, "user_stories": user_stories, "implementation_plan": implementation_plan, "code_skeleton": code_skeleton}


def qa_node(state: OrchestratorState, *, llm: Any, prompts: PromptLibrary) -> OrchestratorState:
    run_dir = state.get("run_dir") or "runs"
    code = state.get("code_skeleton", "")
    stories = state.get("user_stories", "")
    api = state.get("api_contract", "")

    unit_prompt = prompts.test_plan_unit().replace("[PASTE FUNCTION OR CLASS]", code)                                        .replace("[LANGUAGE]", "(language)")                                        .replace("[JEST / PYTEST / JUNIT / etc.]", "(test framework)")                                        .replace("[JEST MOCKS / MOCKITO / UNITTEST.MOCK / etc.]", "(mocking)")                                        .replace("[PASTE INTERFACES OR SIGNATURES]", "(derive from code)")
    unit_tests = llm.invoke(unit_prompt)

    int_prompt = prompts.test_plan_integration().replace("[METHOD]", "(method)")                                              .replace("[PATH]", "(path)")                                              .replace("[PASTE OPENAPI SPEC SECTION]", api or "(no api)")                                              .replace("[DB TYPE AND RELEVANT TABLES]", "(db)")                                              .replace("[AUTH MECHANISM]", "(auth)")                                              .replace("[SUPERTEST / PYTEST / POSTMAN / etc.]", "(framework)")
    integration_tests = llm.invoke(int_prompt)

    sec_prompt = prompts.test_security().replace("[FEATURE DESCRIPTION]", state.get("idea", ""))                                       .replace("[LIST ENDPOINTS]", "(derive from OpenAPI)")                                       .replace("[JWT / OAuth / Session]", "(auth)")                                       .replace("[PII / Financial / Public]", "(classify data)")
    security_tests = llm.invoke(sec_prompt)

    coverage_prompt = prompts.test_coverage_gaps().replace("[PASTE SOURCE FILE]", code)                                               .replace("[PASTE TEST FILE]", unit_tests)                                               .replace("[PASTE COVERAGE OUTPUT]", "(not available)")
    coverage_gaps = llm.invoke(coverage_prompt)

    # Heuristic defect extraction from coverage_gaps (or model output)
    defects = _extract_defects(coverage_gaps)

    test_plan = "\n\n".join([
        "# Unit Tests\n" + unit_tests,
        "# Integration Tests\n" + integration_tests,
        "# Security Tests\n" + security_tests,
        "# Coverage Gaps\n" + coverage_gaps,
    ])

    write_artifact(run_dir, "10_test_plan.md", test_plan)
    write_artifact(run_dir, "11_coverage_gaps.md", coverage_gaps)

    return {**state, "test_plan": test_plan, "defect_list": defects, "coverage_map": "(REQ/US → tests mapping TBD)"}
