---
# Moved from the old Webflow site on 2026-12-02, with its address and text as they were.
title: 'Touchbase AI - AI Follow-Up Automation SaaS'
slug: follow-up-agent
moved: true
order: 11
category: 'Sales'
summary: 'Our own AI follow-up SaaS. Since we moved our sales onto it, we close 50% more deals - every lead gets a personalized email/SMS cadence, with zero manual sequencing.'
cover: /assets/img/projects/follow-up-agent.webp
coverAlt: 'Cover image of the project Touchbase AI - AI Follow-Up Automation SaaS'
date: 2026-04-06
minutes: 1
videos:
  - https://youtu.be/p4uRAUyTLFY | 6:54 | The follow-up automation step by step: Google Sheets, Fathom and email
images:
  - /assets/img/projects/follow-up-agent/touchbase-ai-dashboard-follow-ups.webp | Touchbase AI dashboard with drafts waiting for approval, follow-ups grouped by status and totals for leads, emails and SMS. Lead names are blurred.
  - /assets/img/projects/follow-up-agent/touchbase-ai-review-queue.webp | Review Queue in Touchbase AI with a drafted email and SMS follow-up waiting for approval, and Approve, Edit and Reject buttons. The message text is blurred.
  - /assets/img/projects/follow-up-agent/touchbase-ai-tasks.webp | AI Tasks in Touchbase AI with a list of instructions and the steps one task went through, from understanding the task to finished. The instruction text is blurred.
  - /assets/img/projects/follow-up-agent/touchbase-ai-dashboard-dark.webp | Touchbase AI dashboard in dark mode
  - /assets/img/projects/follow-up-agent/touchbase-ai-dashboard.webp | Dashboard overview in Touchbase AI with summary cards and charts for leads and sequences
  - /assets/img/projects/follow-up-agent/touchbase-ai-create-account.webp | Create your account screen in Touchbase AI
  - /assets/img/projects/follow-up-agent/touchbase-ai-import-leads.webp | Import leads dialog in Touchbase AI with a box to drop a CSV file
  - /assets/img/projects/follow-up-agent/touchbase-ai-settings.webp | Settings screen in Touchbase AI
---
## Client & The Problem

Artech Digital's sales team needed a structured, repeatable follow-up system after sales interactions. Leads were falling through the cracks after no-shows and post-call conversations, with no consistent cadence for follow-up, logging, or handoff to the next stage. Manual tracking across email, SMS, and a Lead DB was creating gaps and lost conversions.

## Solution

We built a VA-operated follow-up automation system with three distinct flows triggered by lead status: No-Show re-engagement (Flow A), post-call PRD booking (Flow B), and PRD delivery close (Flow C). Each flow runs a multi-touch email/SMS cadence (up to 7 steps over 22 days), with messages generated via custom ChatGPT prompts fed by Fathom call transcripts. Every touch is BCC'd to the account owner, logged in the Lead DB, and stopped automatically when a lead books, buys, or declines.

## Results

**50% more deals closed** since Artech Digital moved its own sales follow-up onto Touchbase AI.

Full follow-up coverage across all three pipeline stages with zero manual sequencing. Consistent cadence execution, structured logging per touch (channel, template, reply status, next date), and clear stop rules eliminate drop-offs. Sequences are auto-personalized per lead using Fathom transcripts + ChatGPT - reducing VA prep time per lead significantly.

## Timeline

This build took about 2 months to complete from start to finish.

## Stack

- Twilio
