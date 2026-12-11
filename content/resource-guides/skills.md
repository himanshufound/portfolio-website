---
title: Three Claude Code Skills and Tools to Reduce Token Usage
description: Compare Caveman, Ponytail and Codegraph, with practical guidance on concise responses, simpler code changes and repository context.
---
Claude Code can use a lot of context even for a small change. These three tools focus on different parts of that workflow: the amount of text the assistant writes, the complexity of the implementation, and the amount of repository context it needs.

## What each tool does

- **Caveman** encourages shorter explanations and less repetitive commentary. It is useful for routine commands and straightforward coding tasks where extended discussion is unnecessary.
- **Ponytail** encourages simpler solutions over prematurely complex abstractions. It is useful when a small fix is being treated like a large architecture project.
- **Codegraph** provides structured information about a repository's code. It can make navigating a codebase more efficient than repeatedly reading entire files.

## How to use the three together

Start with one tool and a small task in a disposable branch. Compare the resulting changes with an ordinary Claude Code session. Add the next tool only when you understand what the first one changes.

For a bug fix, first locate the affected module, then describe the smallest acceptable change, then ask for a concise summary and a focused test. This makes it easier to assess whether the tools actually helped.

## Limitations

Token reductions depend on the model, task, repository and session history. Concise output is not a reason to skip security checks, tests or important explanations. Keep the ability to request a detailed explanation when needed.
