---
name: use-freellmapi
description: Call LLMs through a FreeLLMAPI gateway (github.com/tashfeenahmed/freellmapi), a self-hosted router that stacks free tiers from many providers (Gemini, Groq, Cerebras, Mistral, OpenRouter, NVIDIA, ...) behind one OpenAI-compatible /v1 endpoint and one Anthropic-compatible /v1/messages endpoint. Use when the user wants to use FreeLLMAPI or "free LLM API", send prompts to free models, point an OpenAI/Anthropic SDK, Claude Code, Codex or another agent at the gateway, pick a routing strategy (auto, auto:fast, auto:smart, ...), list available models, check usage, or debug which provider served a request.
---

# use-freellmapi

FreeLLMAPI is a local-first gateway. It runs on the user's machine or server
(default `http://localhost:3001`), holds the provider keys encrypted, and
exposes a single **unified key** (`freellmapi-...`). Clients only ever see
that key and the gateway URL.

## 1. Configuration

Read these from the environment. Never hard-code or echo the key:

| Variable | Default | Meaning |
|---|---|---|
| `FREELLMAPI_URL` | `http://localhost:3001` | Gateway origin, without `/v1` |
| `FREELLMAPI_KEY` | (none, required) | Unified key from the dashboard **Keys** page header |

If `FREELLMAPI_KEY` is missing, ask the user to set it. Never ask them to
paste it into chat. In a cloud session, request it as a credential for the
gateway host.

Check that the gateway is up before doing anything else:

```bash
scripts/freellm.sh models        # lists the models that can serve a request now
```

If there is no gateway yet, point the user to the install options. Running
them installs software, so confirm with the user first.
- Docker one-liner: `curl -fsSL https://freellmapi.co/install.sh | bash`.
  Suggest reading the script before running it.
- Desktop app: macOS/Windows from GitHub Releases or the Microsoft Store.
- Then open `http://localhost:3001`, add provider keys on **Keys**, and copy
  the unified key.

## 2. Choosing a model

Pass one of these as `model`:

- `auto`: the router picks, following the active fallback chain (the default).
- `auto:fast`, `auto:smart`, `auto:reliable`, `auto:balanced`, `auto:cheap`:
  rank every enabled model by that strategy and ignore the chain order.
- `auto:<profile>`: a named fallback chain from the dashboard, such as `auto:coding`.
- `fusion`: fans the prompt out to several models in parallel, then a judge
  merges the drafts. Slower, but better for hard questions.
- A concrete model id from `GET /v1/models?available=true`, such as `gemini-2.5-flash`.

For code, send `X-FreeLLM-Task-Type: code` to bias routing toward stronger models.

## 3. Calling it

**Quick one-shot (bundled script):**
```bash
scripts/freellm.sh chat "Summarise this in one line: ..."          # model=auto
FREELLM_MODEL=auto:smart scripts/freellm.sh chat "Explain ..."     # other strategy
echo "long prompt" | scripts/freellm.sh chat -                     # prompt from stdin
scripts/freellm.sh usage                                           # this month's usage
```
The script prints the answer on stdout and the `X-Routed-Via` provider on stderr.

**OpenAI SDK (Python):**
```python
import os
from openai import OpenAI
client = OpenAI(base_url=os.environ.get("FREELLMAPI_URL", "http://localhost:3001") + "/v1",
                api_key=os.environ["FREELLMAPI_KEY"])
raw = client.chat.completions.with_raw_response.create(
    model="auto", messages=[{"role": "user", "content": "hi"}])
print(raw.parse().choices[0].message.content, raw.headers.get("x-routed-via"))
```
Streaming (`stream=True`), `tools`, `response_format`, vision input,
`/v1/embeddings`, `/v1/images/generations`, `/v1/audio/speech`,
`/v1/audio/transcriptions` and `/v1/responses` all work the standard OpenAI way.

**Anthropic SDK / Messages API:** use the origin as the base URL, because the
SDK appends `/v1/messages` itself. Both `x-api-key` and `Authorization: Bearer`
are accepted. Claude model names (`opus`/`sonnet`/`haiku`) map to the pool
through the dashboard's **Keys → Anthropic** tab.

**Coding agents:**
- Claude Code: `export ANTHROPIC_BASE_URL=$FREELLMAPI_URL` and
  `export ANTHROPIC_AUTH_TOKEN=$FREELLMAPI_KEY`. Use `ANTHROPIC_AUTH_TOKEN`,
  **not** `ANTHROPIC_API_KEY`, because Claude Code refuses to start with a
  conflicting API key. You can also run
  `npx freellmapi launch` or `npx freellmapi setup-claude --url ... --api-key ...`.
- Codex: `npx freellmapi launch-codex`. Other agents (Cursor, Cline, Aider,
  OpenCode, Gemini CLI...) take the base URL `$FREELLMAPI_URL/v1` plus the
  unified key. The setup generators accept `--dry-run`, so show the user the
  config change before writing it.

## 4. Debugging and limits

- `X-Routed-Via: <platform>/<model>` names the provider that served the request.
- `X-Fallback-Attempts` and `X-Fallback-Trail` list the hops that failed (rate
  limits, timeouts) before one succeeded.
- `429 quota_exceeded` means every key for that route is capped. Try a
  different `auto:*` strategy, add more provider keys, or wait for the reset
  (`GET /v1/usage` shows `resetsAt`).
- Free models differ in quality and context size, and conversations stick to
  one model for about 30 minutes. For long or critical work, pin a capable
  model id or use `auto:smart`.
- Prompts go to the upstream providers the user enabled, and free tiers may
  log or train on data. Warn the user before sending secrets or sensitive data.
