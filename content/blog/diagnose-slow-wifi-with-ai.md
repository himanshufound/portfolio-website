---
title: How to diagnose slow Wi-Fi with AI: a practical testing workflow
description: Use an AI assistant to compare speed tests, locate weak Wi-Fi coverage and understand latency without exposing passwords or changing router settings blindly.
date: 2026-12-11
tags: [AI automation, troubleshooting, Wi-Fi]
---

If your Wi-Fi feels slow, the first step is not changing random settings. It is finding out whether the problem is the connection to your router, the internet connection itself or an application on your device.

An AI assistant can help organize tests and interpret the results, but it cannot guarantee a speed increase. Keep it in read-only diagnostic mode and do not give it router passwords.

## 1. Make a baseline

Choose a device, a test service and a location. Run the same download, upload and latency tests several times and save the median results. Write down the time of day and whether other work was running on the device.

Compare that baseline against results near the router. If a wired connection is available, a comparison under similar conditions can help separate wireless coverage problems from a wider issue.

## 2. Compare locations or times

Here is an example of a troubleshooting log. These numbers are illustrative, not actual test results.

| Test location | Download | Upload | Latency |
| --- | --- | --- | --- |
| Near router | 180 Mbps | 40 Mbps | 18 ms |
| Bedroom | 35 Mbps | 12 Mbps | 50 ms |
| Bedroom after a placement adjustment | 70 Mbps | 25 Mbps | 34 ms |

A consistent decline with distance suggests that wireless conditions deserve more investigation. It is not definitive proof: congestion, device capabilities and wider network conditions can also affect results.

Ask the AI to propose the next diagnostic test that distinguishes those possibilities rather than telling it to fix everything at once.

## 3. Diagnose lag separately from download speed

A connection can download files quickly and still feel unreliable during a meeting or a game. Compare idle latency with latency during normal network use. Note whether spikes, jitter or packet loss occur under load, and tell the assistant which activity triggers the problem.

If the issue happens mainly away from the router, coverage may be involved. If it happens during heavy uploads even near the router, compare with an unloaded test before deciding whether to investigate congestion or queueing.

## 4. Make one reversible change

Start with straightforward options, such as testing another location or closing a nonessential download. Change only one variable at a time, then repeat your original measurements. Record whether it helped and revert it if it made things worse.

Avoid sharing passwords, unredacted network inventories, or private identifiers. Do not give an assistant unrestricted access to a router's administration interface. Only run diagnostic commands you understand and approve, and work only on devices and networks you are authorized to inspect.

## Get the prompts

The [Claude Code Wi-Fi prompts resource](/resources/wifi) contains three prompts for organizing speed tests, coverage comparisons and latency diagnostics. Use them as a starting point and add your own measurements.

The goal is to understand the actual bottleneck, not to chase a speed number from someone else's setup.
