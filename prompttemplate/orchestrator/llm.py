from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Optional, Any


@dataclass
class LLMConfig:
    provider: str  # "openai" | "azure" | "mock"
    model_name: str = "gpt-4.1-mini"
    azure_endpoint: Optional[str] = None
    azure_deployment: Optional[str] = None


class MockLLM:
    """Deterministic fallback for wiring/testing without keys."""

    def invoke(self, prompt: str) -> str:
        return (
            "[MOCK OUTPUT]\n\n"
            "This is a deterministic mock response.\n"
            "Prompt hash: " + str(abs(hash(prompt)) % 10_000_000)
        )


class TextLLMAdapter:
    def __init__(self, model: Any):
        self._model = model

    def invoke(self, prompt: str) -> str:
        response = self._model.invoke(prompt)
        content = getattr(response, "content", response)
        if isinstance(content, list):
            return "\n".join(str(item) for item in content)
        return str(content)


def build_llm() -> object:
    """Return an object with .invoke(str)->str."""
    openai_key = os.getenv("OPENAI_API_KEY")
    azure_key = os.getenv("AZURE_OPENAI_API_KEY")
    allow_mock = os.getenv("ALLOW_MOCK_LLM", "").lower() in {"1", "true", "yes"}

    has_azure_env = bool(
        azure_key
        and os.getenv("AZURE_OPENAI_ENDPOINT")
        and os.getenv("AZURE_OPENAI_DEPLOYMENT")
    )
    azure_api_version = os.getenv("AZURE_OPENAI_API_VERSION") or os.getenv("OPENAI_API_VERSION")

    if has_azure_env or openai_key:
        try:
            from langchain.chat_models import init_chat_model
        except ModuleNotFoundError as exc:
            if exc.name == "langchain":
                raise SystemExit(
                    "Missing dependency: langchain. Install dependencies with: "
                    "python -m pip install -r requirements.txt"
                )
            raise

        if has_azure_env:
            deployment = os.getenv("AZURE_OPENAI_DEPLOYMENT")
            if not azure_api_version:
                raise SystemExit(
                    "Missing Azure API version. Set AZURE_OPENAI_API_VERSION (or OPENAI_API_VERSION)."
                )
            model = init_chat_model(
                deployment,
                model_provider="azure_openai",
                api_version=azure_api_version,
            )
            return TextLLMAdapter(model)

        model_name = os.getenv("MODEL_NAME", "gpt-4.1-mini")
        model = init_chat_model(model_name, model_provider="openai")
        return TextLLMAdapter(model)

    if allow_mock:
        return MockLLM()

    raise SystemExit(
        "No LLM credentials found. Configure Azure or OpenAI environment variables.\n"
        "Azure required vars: AZURE_OPENAI_API_KEY, AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_DEPLOYMENT\n"
        "OpenAI required vars: OPENAI_API_KEY (optional MODEL_NAME)\n"
        "If you intentionally want mock responses, set ALLOW_MOCK_LLM=1."
    )
