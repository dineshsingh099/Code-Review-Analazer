from google import genai
from google.genai import types
from config.settings import settings
import asyncio
import hashlib
import re

client = genai.Client(api_key=settings.GOOGLE_GEMINI_KEY)

_FULL_LINE_COMMENT_RE = re.compile(
    r"^[ \t]*(?:#.*|//.*|/\*.*\*/[ \t]*)$"
)

_FIX_BLOCK_RE = re.compile(
    r"(## Recommended Fix\s*\n+```[a-zA-Z0-9]*\n)(.*?)(\n```)",
    re.DOTALL,
)


def _strip_comment_lines(code: str) -> str:
    kept_lines = []
    for line in code.split("\n"):
        if _FULL_LINE_COMMENT_RE.match(line):
            continue
        kept_lines.append(line)
    cleaned = "\n".join(kept_lines)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
    return cleaned


def strip_comments_from_recommended_fix(response_text: str) -> str:
    match = _FIX_BLOCK_RE.search(response_text)
    if not match:
        return response_text
    before, code, after = match.groups()
    cleaned_code = _strip_comment_lines(code)
    return response_text[: match.start()] + before + cleaned_code + after + response_text[match.end():]


async def stream_ai_response(prompt: str, user_id: str = "anonymous"):
    retries = 3
    seed = int(hashlib.sha256(prompt.encode("utf-8")).hexdigest(), 16) % (2**31)

    config = types.GenerateContentConfig(
        system_instruction=settings.SYSTEM_INSTRUCTION,
        temperature=0.15,
        seed=seed,
    )

    for attempt in range(retries):
        try:
            response = await asyncio.to_thread(
                lambda: client.models.generate_content(
                    model=settings.GEMINI_MODEL,
                    contents=prompt,
                    config=config,
                )
            )
            yield strip_comments_from_recommended_fix(response.text)
            return
        except Exception as e:
            if "503" in str(e) and attempt < retries - 1:
                await asyncio.sleep(2 ** attempt)
            else:
                yield f"[Error]: {str(e)}"
                return

    yield "[Error]: Model overloaded, try again later"