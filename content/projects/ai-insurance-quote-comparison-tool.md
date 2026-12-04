---
title: 'AI Insurance Quote Comparison Tool'
slug: ai-insurance-quote-comparison-tool
order: 4
category: 'Insurance'
client: 'UK Insurance Broker'
summary: 'A web app that turns a stack of insurer quote PDFs into a side-by-side comparison and a client-ready presentation for a UK credit insurance brokerage.'
cover: /assets/img/projects/ai-insurance-quote-comparison-tool.webp
coverAlt: 'Title card: AI Insurance Quote Comparison Tool. Client: UK Insurance Broker.'
date: 2026-12-02
video: ebpwhs | Insurance Quote Comparison Tool walkthrough | A 1-minute walkthrough of the tool
images:
  - /assets/img/projects/ai-insurance-quote-comparison-tool/quote-comparison-tool-sign-in.webp | Sign-in screen of the credit insurance quote comparison tool | The tool's sign-in screen
---
## Client & The Problem

A UK credit-insurance brokerage compared insurer quotes by hand. For each client, a broker opened up to six quotes and a credit-limit document, read them side by side, and copied the same terms into a spreadsheet. Then the broker rebuilt a seven-page PowerPoint. Each presentation took 30-40 minutes of a broker's time.

## Solution

We built a web app that turns a stack of quote PDFs into a client-ready presentation. The broker creates a client project and uploads the insurer quotes and credit-limit files. AI extracts the key terms from each quote, maps each insurer's wording to standard terms, and lays them out in one side-by-side table. The broker checks the table, edits any value, picks the recommended insurer and clicks generate. The app produces the firm's own seven-page presentation in PowerPoint and PDF.

Two rules guide the build. Every field can be edited by the broker. When the system is not sure of a value, it leaves the field blank instead of guessing. Each value links back to its page in the source PDF.

## Results

The tool removes the copy-and-paste step from every comparison. Brokers review one table instead of building a spreadsheet and slides from scratch. It handles quotes from the insurers the firm works with, including scanned documents. It supports both new clients and renewals. The app is deployed and the client's brokers are testing it.

## Stack

- **Frontend:** Next.js
- **Backend:** Python, FastAPI
- **Database, Auth & Storage:** Supabase (EU region)
- **Document Reading:** Azure Document Intelligence (OCR for scanned PDFs)
- **AI Extraction:** OpenAI
- **Document Generation:** python-pptx and openpyxl (PowerPoint, PDF, Excel)
