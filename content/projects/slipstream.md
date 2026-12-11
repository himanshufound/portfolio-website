---
title: Slipstream — F1 team radio analytics case study
description: A Trackshift Paytm Hackathon-winning F1 analytics project that prioritizes radio calls using driver baselines, telemetry and explainable feature weights.
heading: Slipstream: An explainable F1 team-radio triage tool
tag: Motorsport analytics · hackathon winner
---

Slipstream, the silent co-driver, is a pit-wall tool for prioritizing Formula 1 team radio. Its purpose is to identify which calls deserve another listen and how much room the communications channel has, rather than assign a psychological label to a driver.

[Visit the live project](https://goodmaxgram.vercel.app/) or explore its [portfolio preview](/#work).

## The problem

A race produces a constant stream of radio calls and telemetry. The challenge is determining which moments need attention without turning a model's interpretation into an unsupported judgment about a person.

The project addresses a focused question: can the system surface moments worth listening to while exposing why they were selected?

## The approach

Slipstream compares each driver's radio against that driver's own baseline. It also uses calls from the same session for comparisons, rather than assuming that radio recorded in different races is directly comparable.

The product cross-checks voice, car telemetry and race-control information before flagging calls. The resulting score can be decomposed into the feature weights that produced it, giving operators a way to examine the reasoning. If the available audio is insufficient, the tool can decline to answer.

## Design decisions

- Compare against the same driver's baseline rather than treating everyone as if they speak in identical ways.
- Use supporting context instead of relying on audio alone.
- Make the output explainable through its contributing feature weights.
- Limit the recommendation to communications capacity and avoid claiming to predict what the driver feels.
- Treat uncertain or incomplete inputs as a reason to abstain, not a reason to guess.

My work on the project brought these analytical constraints into a usable product concept, where a human listener remains responsible for interpreting the call.

## Results

The project won the Trackshift Paytm Hackathon, which the portfolio records as having more than 5,000 entrants. The project reports scoring 1,308 team-radio clips covering 366 races and a reported accuracy of 98.7% on six weekends excluded from tuning.

That accuracy describes the project's own evaluation. It should not be interpreted as validated operational performance for a racing team or a guarantee for future sessions.

## What this project demonstrates

Explainability can be a product feature rather than something added after a model is trained. An interface that makes the evidence behind a ranking visible gives users a better basis for challenging it.

See my [other product case studies](/projects) or [get in touch](/work-with-me) about analytics and AI product work.
