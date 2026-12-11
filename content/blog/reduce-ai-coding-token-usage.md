---
title: How to reduce AI coding token usage without sacrificing quality
description: A practical workflow to reduce unnecessary context, code and explanations in Claude Code and other AI coding agents, with a repeatable comparison test.
date: 2026-12-11
tags: [AI coding, Claude Code, developer workflow]
---

Long chats are not the only reason an AI coding session becomes expensive. An agent can spend a lot of effort reading files it does not need, add unnecessary code, or repeatedly explain the same decisions. Those are different problems, so they need different fixes.

Start with a real task rather than a token-saving percentage. A short answer that misses the bug is not cheaper if you have to ask three more times.

## 1. Give the agent a narrow task

Instead of asking an agent to improve a whole website, give it a specific outcome, a boundary and a test:

> Fix the empty-state layout on the resources page. Keep the existing design and authentication unchanged. Inspect only the files needed for this behavior. Run the existing build and describe the change and any risks in three bullets.

This makes it easier to decide what the agent needs to read and when it should stop. For cross-cutting changes, expand the scope deliberately rather than enforcing an arbitrary file limit.

## 2. Separate three types of overhead

| Symptom | What to change |
| --- | --- |
| Long explanations and repeated summaries | Request concise explanations. Keep warnings and important decisions intact. |
| A tiny feature becomes a large refactor | Require the smallest complete change and explain why extra code is necessary. |
| The agent repeatedly scans a large repository | Use a code index or ask for targeted symbol lookup before reading entire files. |

The three tools featured in my [Claude Code resource collection](/resources/skills) address these different problems: Caveman for communication style, Ponytail for narrow implementations and CodeGraph for understanding code relationships. Pick the one that addresses your actual bottleneck. For official installation instructions and supported agents, check the repository links in that collection.

## 3. Compare the results, not just the token count

Try this with a small change on a disposable branch:

1. Record the starting commit and use the same model in both runs.
2. Ask the agent to solve the same well-defined task from a clean session.
3. Run it once with your normal settings and once with the optimization you want to test. Reset to the same baseline between runs.
4. Record the usage numbers your client actually reports, the files changed, elapsed time and test results.
5. Review the resulting changes. Reject a cheaper run that fails the acceptance criteria or introduces a regression.

A small table makes comparison straightforward:

| Measurement | Baseline | Optimized |
| --- | --- | --- |
| Reported input and output tokens | Record | Record |
| Tool calls | Record | Record |
| Changed files and lines | Record | Record |
| Acceptance tests | Pass or fail | Pass or fail |
| Manual review | Pass or fail | Pass or fail |

Do not compare numbers from different billing definitions. Cached input, reasoning and output tokens may have different costs. An individual run is also noisy, so repeat the comparison across several common tasks before deciding which setting to keep.

## 4. Keep safety checks and make the workflow repeatable

Concise instructions should not suppress uncertainty, errors or questions about destructive changes. The agent still needs to inspect the relevant code and run meaningful tests. A code index is an aid to navigation, not a substitute for reading the implementation when correctness depends on it.

A project instruction file can hold these constraints so you do not repeat them at the start of every session.

If you want to see what your longer-term usage looks like, read the [guide to interpreting AI coding activity](/blog/understand-ai-coding-usage) or visit the [AI tools and prompts library](/resources).
