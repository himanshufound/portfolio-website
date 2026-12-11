---
title: What your AI coding usage data can and cannot tell you
description: Learn how to interpret Claude Code and Codex usage reports, session counts, token totals and local history without drawing misleading conclusions.
date: 2026-12-11
tags: [AI coding, Claude Code, Codex, analytics]
---

A yearly AI coding recap can be entertaining. It can also help you discover where your coding time goes. But a chart showing millions of tokens or hundreds of conversations does not prove that a project shipped faster or that every session was productive.

Here is how I would turn a local coding recap into a useful review.

## Start with the available session history

Some AI coding tools write session files to your own machine. A recap tool can read those files and extract the data they contain. That is different from an official account-wide statement from a provider.

The open-source [AI Wrapped project](/resources/claude-wrapped) is an example of a tool that builds visual recaps from local agent history. The tool documentation linked from that resource describes supported agents and the local-browser workflow. Before running any third-party package, inspect its source and the version you intend to use.

## Read these metrics carefully

| Metric | Useful interpretation | What it does not prove |
| --- | --- | --- |
| Number of sessions | How often you started or returned to coding work | Number of completed projects |
| Tokens reported in logs | How much model processing was recorded | Exact total invoice or plan usage |
| Tool calls | How often an agent interacted with tools | How useful each call was |
| Project activity | Where the recorded sessions were concentrated | Whether those projects reached production |

Session counts can be affected by restarts, and several agents might record the same work differently. Retained logs may omit earlier sessions, history on other devices, archived files or conversations outside the selected tools. If a metric is missing, label it unknown instead of treating it as zero.

## Pick one change to test next month

Instead of optimizing your entire workflow based on a recap, investigate one pattern.

- If one project dominates tool calls, identify whether the agent keeps re-reading similar files.
- If a task repeatedly restarts, document its prerequisites and acceptance test.
- If long conversations are needed for small changes, experiment with shorter, self-contained tasks.

Use a [repeatable token-usage comparison](/blog/reduce-ai-coding-token-usage) to check that the change preserves output quality.

## Review the privacy settings before sharing

Your recap might contain repository names, project details or other information you would not normally publish. Preview a card privately, select only the aggregate information you want to disclose, and check what the sharing feature sends to a service outside your machine.

Avoid uploading raw session logs containing private source code, confidential prompts or credentials. Check current tool documentation for how local processing, sharing and deletion work.

The real value of a recap is not the prettiest chart. It is knowing which observations are reliable enough to improve the way you work.
