---
title: FocusFlow — ADHD-friendly AI productivity workspace
description: A case study on FocusFlow, a six-room productivity interface with Claude, bite-sized replies and a bring-your-own-key approach.
heading: FocusFlow: An ADHD-friendly productivity workspace
tag: Productivity · v0.2 · bring your own key
---

FocusFlow is a productivity workspace designed to reduce the number of decisions a user must make before starting work. It combines focused productivity tools with Claude, using a bring-your-own-key setup.

[Open FocusFlow](https://flow.himanshufr.me/) or see its [interactive preview](/#work).

## The problem

A productivity application can become another source of distraction when its primary actions are hidden across menus, dashboards and complicated configurations. Large AI-generated responses can also make a simple next step harder to find.

The project asks how a smaller interface could support task capture, focused work and reflection without creating another system that needs managing.

## The product

FocusFlow has six dedicated areas:

- **Chat:** Claude-based assistance presented in bite-sized cards.
- **Focus:** A workspace for the task at hand.
- **Brain dump:** A place to capture thoughts quickly without navigating a complex menu.
- **Timer:** A separate space for timed work.
- **Check-in:** An area to pause and reflect.
- **Settings:** Configuration kept out of the primary workflow.

The design keeps the main actions close at hand. Instead of encouraging the user to explore a growing collection of features, it establishes a clear boundary: six rooms, each with a distinct purpose.

## Design decisions

The project uses the user's own API key instead of sending it to my own backend. Claude's responses are organized into smaller cards to make them easier to scan. Separating quick capture from focused work lets someone record an interruption without needing to reorganize the task they were working on.

These choices prioritize interface simplicity and user-controlled configuration over adding another general-purpose productivity dashboard.

## Current state

The portfolio identifies FocusFlow as version 0.2, with six rooms and no API keys or user data stored on my servers. This does not imply that third-party APIs never receive information; users should review the policies of services they choose to connect.

FocusFlow is designed for productivity and accessibility rather than medical treatment. It has not been presented as a clinically validated ADHD intervention.

## What this project demonstrates

Product design often involves deciding what not to include. FocusFlow's small interface and compact AI responses show how intentional constraints can support a particular workflow without relying on a large feature list.

Explore [more project case studies](/projects), [my AI guides and resources](/resources), or [work with me](/work-with-me).
