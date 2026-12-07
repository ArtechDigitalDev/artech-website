---
title: 'NALO - AI Construction Permitting SaaS'
slug: nalo-ai-construction-permitting-saas
order: 3
featured: 2
category: 'Construction'
client: 'Startup Founder'
summary: 'An AI SaaS that turns an address, a guided form and site photos into a permit plan set and 3D renders in minutes, checked against local building codes.'
cover: /assets/img/projects/nalo-ai-construction-permitting-saas.webp
coverAlt: 'Title card: NALO - AI Construction Permitting SaaS. Client: Startup Founder.'
date: 2026-12-02
website: https://www.nalohq.com/
videos:
  - https://youtu.be/1Y15FS2Nkj0 | 1:06 | Buying a 3D plan and editing it | 1280x580
images:
  - /assets/img/projects/nalo-ai-construction-permitting-saas/nalo-home-page.webp | NALO home page with the headline: Plans for your home project. Within a few hours. | NALO's home page
  - /assets/img/projects/nalo-ai-construction-permitting-saas/nalo-how-it-works.webp | The four steps in NALO: enter your address, answer a few questions, upload your files, download your plans | Four steps from an address to a set of plans
  - /assets/img/projects/nalo-ai-construction-permitting-saas/nalo-permit-plans-and-3d-renders.webp | NALO's three products: Permit Plan, Permit Plan with 3D Design, and 3D Design | Permit plans, 3D renders, or both
  - /assets/img/projects/nalo-ai-construction-permitting-saas/nalo-sign-in.webp | NALO sign-in screen | The sign-in screen
---
## Client & The Problem

A startup founder in Texas wanted to fix how homeowners and contractors get permit drawings. Today they hire a structural engineer. That costs $800-$3,000 and takes 4-5 days per project. Cities often reject plans that miss local building codes, which adds more delay.

## Solution

We are building an AI SaaS that creates permit plans in minutes. The user enters an address, fills in a guided form and uploads site photos. The system generates a 7-sheet, AutoCAD-style permit plan set as a PDF. It also creates photorealistic 3D renders of the finished project from several angles. A knowledge base of local city building codes checks the project during intake.

The work runs in two stages. The proof of concept covers one project type, a patio cover. The MVP adds more project types, a contractor dashboard, subscriptions and payments.

## Results

The proof of concept takes a user from the intake form to a permit-style plan set and 3D renders on one preview page. The product goal is a plan set in under 5 minutes for $89-$149, against days and thousands of dollars today. The first release focuses on Texas residential projects.

## Stack

- **Frontend:** React
- **Backend:** Python, FastAPI, PostgreSQL, Redis, Celery, Docker
- **AI Generation:** LLM APIs with structured outputs
- **Code Checks:** RAG pipeline over local building codes
- **3D Renders:** AI image generation
- **Documents:** Automated PDF plan generation
- **Storage:** AWS S3
