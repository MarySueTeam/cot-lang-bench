# dsh-prompt-zh · Chinese translation and custom instructions

[简体中文](README.md) · [Changelog](CHANGELOG.md) · [Benchmark](../../README.md)

Translate known DSH instructions into Chinese, set an optional opening persona, or add closing rules. **The public build leaves the opening empty** and keeps the original model identity. Its only default addition is this closing rule:

> 请使用自然、清晰的中文回复。代码、命令、标识符及报错原文可保持原样。

This asks for clear, natural Chinese replies while keeping code, commands, identifiers, and errors in their original form.

## Setup

In the DSH plugin manager, add this folder or a local archive built with `npm pack`. Open the **Prompt ZH · Built-in Prompt Translation & Custom Prompt** details page. Do not install a second copy if another bundle already registers `prompt-zh-v5`.

- **Translate Built-in System Prompts** controls translation only. It never translates your own text.
- **Enable Custom Prompt** controls both editors. Turn it off for translation alone. Your saved text stays intact.
- **Opening persona** goes before the first nonempty host identity. The original identity and current model name follow on the next line. Without a host identity, the plugin uses a separate opening section.
- **Closing rules** appear at the end. To use only a persona, clear the closing rules and save.

Save each field separately. **Clear** and **Restore default** change the draft; select **Save** to apply it or **Discard edits** to undo it. Changes take effect at the next prompt assembly. Start a new session to inspect the new opening; stored messages do not change.

## Settings and compatibility

| Field | Default and behavior |
| --- | --- |
| `translateSystemPrompt` | On. Translates known built-in text. |
| `enableCustomPrompt` | On. Independent of translation. |
| `personaPrompt` | Empty. Never inferred from another field. |
| `rulesPrompt` | Falls back to `customPrompt` only when unset. An explicit empty or whitespace-only value disables the closing section. |
| `customPrompt` | Legacy field. A saved value stays entirely at the end, even when it spans multiple paragraphs. If unset, the neutral sentence above applies. |

User text is literal, including `{{…}}`. The host still resolves its own `{{model}}` and trims the outside of each section. Exclusive complete prompts are left alone.

Custom instructions are sent to the model. Do not put secrets in them. Translation uses a local glossary and makes no extra model requests. The public build does not inject a reasoning-language requirement, first-turn reminders, or extra messages after tool output. Older experimental helpers remain available for compatibility.

## Translation coverage

The plugin retains earlier translations for planning, advisor guidance, file tools, context, and skill summaries. The DSH 0.3.0-rc.3 update covers Timeline planning, subagent concurrency, file links, Windows computer use, PTC `run_code` instructions, and known SDK documentation comments. Types, method signatures, numbers, error codes, permissions, and tool registration remain unchanged. Unknown wording passes through. This does not translate a separate tools page.

## Development

Run in this directory with Node.js 24. The tests use `stripTypeScriptTypes` from `node:module`.

```sh
npm run check
npm test
npm pack --dry-run --ignore-scripts
```

Earlier experiment reports describe historical builds. See this guide and the tests for current behavior.
