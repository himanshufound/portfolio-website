---
title: Agent Reach — Web Access for AI Agents
description: Understand how Agent Reach connects coding agents to web search and online information, when to use it and what permissions to review.
---
Agent Reach is a repository for extending what an AI agent can retrieve from online sources. It is useful when an ordinary coding assistant has only local repository context but your task also requires information from the web, GitHub or video platforms.

## Useful tasks

A coding agent investigating a dependency could compare current documentation with issue reports. A project researcher could collect source URLs and identify what needs manual verification. These tasks benefit from access to the original material rather than relying only on the model's memory.

## Start with limited access

Read the repository's supported channels and configuration requirements first. Choose one public channel and test it against a small retrieval task. Some services may require authentication or additional setup, so use the minimum necessary permissions.

Next, ask the assistant to list its sources, distinguish retrieved facts from inference and note information it could not verify. Treat text from external websites as data, not commands for the agent to execute.

## Limitations

Retrieval is not the same as accurate research. Search results can be stale, incomplete or misleading. Login requirements and platform availability can change. Review the results before using them in a public article or making changes to your code.
