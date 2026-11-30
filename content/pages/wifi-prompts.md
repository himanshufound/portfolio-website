---
title: Claude Code Wi-Fi prompts
description: Three prompts for diagnosing slow Wi-Fi, mapping dead zones, and checking lag during calls.
tag: Reel resource
noindex: true
---

Open Claude Code and fill in the bracketed details before you paste a prompt. Start where your connection feels slow. Review any proposed command before approving it, and keep router settings changes manual.

## 1. Find what’s slowing down your Wi-Fi

> Help me diagnose slow Wi-Fi on [Mac or Windows]. My plan is [download/upload Mbps], my router model is [model], and I notice the problem when [activity and location]. Work on my own network and this computer only. Start by explaining the measurements you recommend. Help me get three baseline readings for download, upload, and latency using the same device and test service. Show me how to check my band, channel, link speed, signal strength, nearby channel congestion in aggregate, and local app network activity using built-in tools. If I have a device list from my router, help me interpret a redacted copy. Explain which causes the evidence points to, rank the likely fixes, and suggest one reversible change I can make myself. Ask before running any command. Keep diagnostics read-only and never ask for passwords or change settings.

## 2. Map dead zones

> Help me compare Wi-Fi coverage in [room names]. Use the same device and test service throughout. Ask me for the room label before each test, then log the readings I provide for signal strength, Wi-Fi band, download and upload speed, and latency. Use a spot near the router as a reference. Show the results in a table, flag rooms with weaker coverage, and suggest one router placement change I can try manually. Retest from the same locations. Ask before running any command and keep diagnostics read-only.

## 3. Diagnose lag during calls or gaming

> My [video calls or games] stutter when [describe when it happens]. Help me compare idle latency with latency during a controlled upload or download on my own connection. Explain how to capture jitter and packet loss with the same device, test target, and location. Interpret the results I share and tell me whether they suggest weak Wi-Fi, background traffic, or queueing under load. Flag uncertainty and suggest the next test that would distinguish the likely causes. Ask before running any command, keep diagnostics read-only, and leave settings changes to me.

## Compare the results

Change one thing at a time. Retest from the same spot with the same device and service, then compare the median readings. If Wi-Fi is still slow, a wired comparison can help narrow down where the slowdown occurs.

[Back to video resources](/resources#wifi)
