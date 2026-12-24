---
# Longer text of 10 Dec 2026, week 3 of the SEO/GEO 90-day plan ("Expand the insurance quote comparison case
# study"). Public since 11 Dec 2026: asked whether Artur had approved it, the user answered "Yes, push it".
# The new facts come from the project's recorded calls; the list of them, with their sources, is in the
# plan's working folder outside this repo (week-3-insurance-case-study-facts.md). No prices, by Artur's rule.
title: 'AI Insurance Quote Comparison Tool'
slug: ai-insurance-quote-comparison-tool
order: 4
category: 'Insurance'
client: 'UK Insurance Broker'
summary: 'A web app that turns a stack of insurer quote PDFs into a side-by-side comparison and a client-ready presentation for a UK credit insurance brokerage.'
cover: /assets/img/projects/ai-insurance-quote-comparison-tool.webp
coverAlt: 'Title card: AI Insurance Quote Comparison Tool. Client: UK Insurance Broker.'
date: 2026-12-02
updated: 2026-12-11
video: ebpwhs | Insurance Quote Comparison Tool walkthrough | A 1-minute walkthrough of the tool
images:
  - /assets/img/projects/ai-insurance-quote-comparison-tool/quote-comparison-tool-sign-in.webp | Sign-in screen of the credit insurance quote comparison tool | The tool's sign-in screen
---
## Client & The Problem

The client is a UK credit insurance brokerage with a small team. Credit insurance covers a business when one of its customers does not pay an invoice and goes insolvent. The brokerage asks several insurers for a quote and shows its client how the offers compare.

That comparison was built by hand. For each client, a broker opened up to six quotes and a credit-limit document, read them side by side, and copied the same terms, about 15 from each quote, into a spreadsheet. Then the broker rebuilt a seven-page PowerPoint, usually starting from the last client's file. Each presentation took 30 to 40 minutes of a broker's time.

Every client needs a new presentation at each renewal, and every prospect needs one too. The founder named the cost in the first call: hours that should go to clients, and the risk of a copying mistake in a regulated product.

## What the Client Knew

The founder has presented credit insurance quotes to clients for 15 years. He knew rules that no outside developer would guess, and each one became part of the tool:

- An insurer that was asked and did not quote still has to appear in the presentation. So the broker marks those insurers by hand.
- A renewal is compared with the policy that is about to end. So the tool takes the expiring policy as its starting point.
- The AI must not recommend an insurer. The broker picks one, the firm's standard regulatory wording is filled in, and the broker writes the reasons.
- Some credit limits are agreed with an insurer after the quote arrives. So every limit can be changed by hand.

We asked what mattered more, speed or accuracy. His answer: 70% speed, 30% accuracy. No presentation leaves the firm without a broker reading it, so the AI does the first pass and a person checks it.

## Solution

We built a web app that turns a stack of quote PDFs into a client-ready presentation. The broker creates a client project and uploads the insurer quotes and credit-limit files. AI extracts the key terms from each quote, maps each insurer's wording to standard terms, and lays them out in one side-by-side table. The broker checks the table, edits any value, picks the recommended insurer and clicks generate. The app produces the firm's own seven-page presentation in PowerPoint and PDF.

Two rules guide the build. Every field can be edited by the broker. When the system is not sure of a value, it leaves the field blank instead of guessing. Each value links back to its page in the source PDF.

It is an internal tool. Only the firm's brokers use it.

## How the Build Went

1. **First call.** The founder showed us one real quote and the presentation his team builds from it. That gave us one input and the output he expected.
2. **Discovery.** Our business analyst went through six sample quotes with the client. Discovery produced the requirements, wireframes for all eight screens, a technical plan and an estimate for each module, all before any development.
3. **What Discovery found.** Three things nobody had listed at the start: the renewal flow, the list of insurers that were asked, and uploads that add up. Quotes arrive one at a time, so the presentation is rebuilt as each one comes in. The client chose to keep the full scope.
4. **Build, module by module.** AI extraction came first, because it was the riskiest part. The client tested each module on his own documents before the next one started.

## Results

A presentation that took 30 to 40 minutes now takes about 2 minutes. About 95% of it is ready before a broker touches it.

> "Before we were using the tool, it would probably take us 30 to 40 minutes to put the presentation together. Now it probably takes two minutes. I drag and drop my bits in and 95% of it is done."
>
> David Gurnett, Founder, UK Credit Insurance Brokers

Brokers review one table instead of building a spreadsheet and slides from scratch. The tool handles quotes from the insurers the firm works with, including scanned documents, for both new clients and renewals. When a new underwriter words a term differently, a broker corrects those fields by hand until the tool is adjusted. The firm's brokers build their client presentations in it today.

You can watch David's video review on our page for [insurance brokers](/industries/insurance-brokers).

## Timeline

The first call was on 30 July 2026. Discovery ran through August. Development started in September, and by the end of November the firm's brokers were building client presentations in the tool.

If you know your own industry this well, see [how we build AI products with industry experts](/ai-mvp-development) and [what decides the cost of an AI MVP](/ai-mvp-development-cost).

## Stack

- **Frontend:** Next.js
- **Backend:** Python, FastAPI
- **Database, Auth & Storage:** Supabase (EU region)
- **Document Reading:** Azure Document Intelligence (OCR for scanned PDFs)
- **AI Extraction:** OpenAI
- **Document Generation:** python-pptx and openpyxl (PowerPoint, PDF, Excel)
