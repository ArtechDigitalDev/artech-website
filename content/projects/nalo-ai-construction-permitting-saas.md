---
# Longer text of 14 Dec 2026, week 4 of the SEO/GEO 90-day plan ("Expand the NALO case study"). Public since
# 14 Dec 2026, on the user's "push and commit and deploy the main website"; the questions for Artur in the
# facts list were still open that day. The new facts come from the project's recorded calls and from NALO's
# own public site; the list of them, with sources, is in the plan's working folder outside this repo
# (week-4-nalo-case-study-facts.md). No name of the client, no quote, no price of ours.
# "Solution", "Results" and "Stack" are the public text of 2 Dec 2026, word for word.
# Four more videos added 22 Dec 2026, on request. Their covers are frames taken from the videos themselves
# (none with a price on it); the video of the purchase shows NALO's own price at the checkout.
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
updated: 2026-12-14
website: https://www.nalohq.com/
videos:
  - https://youtu.be/1Y15FS2Nkj0 | 1:06 | Buying a 3D plan and editing it | 1280x580
  - https://youtu.be/PjYAAPv11Rk | 1:01 | Setting up a 3D render | 1280x580 | /assets/img/projects/nalo-ai-construction-permitting-saas/nalo-3d-render-video.webp
  - https://youtu.be/WoYGzKr5V8s | 1:22 | Reviewing and approving a plan as the admin | 1280x616 | /assets/img/projects/nalo-ai-construction-permitting-saas/nalo-admin-review-video.webp
  - https://youtu.be/Hka17bxM9kc | 1:09 | Paying for a permit plan and requesting a correction | 1280x592 | /assets/img/projects/nalo-ai-construction-permitting-saas/nalo-permit-plan-corrections-video.webp
  - https://youtu.be/wQETigjAO1Q | 2:14 | Setting up a permit plan with 3D renders | 1280x580 | /assets/img/projects/nalo-ai-construction-permitting-saas/nalo-permit-plan-and-3d-video.webp
images:
  - /assets/img/projects/nalo-ai-construction-permitting-saas/nalo-home-page.webp | NALO home page with the headline: Plans for your home project. Within a few hours. | NALO's home page
  - /assets/img/projects/nalo-ai-construction-permitting-saas/nalo-how-it-works.webp | The four steps in NALO: enter your address, answer a few questions, upload your files, download your plans | Four steps from an address to a set of plans
  - /assets/img/projects/nalo-ai-construction-permitting-saas/nalo-permit-plans-and-3d-renders.webp | NALO's three products: Permit Plan, Permit Plan with 3D Design, and 3D Design | Permit plans, 3D renders, or both
  - /assets/img/projects/nalo-ai-construction-permitting-saas/nalo-sign-in.webp | NALO sign-in screen | The sign-in screen
---
## Client & The Problem

A startup founder in Texas wanted to fix how homeowners and contractors get permit drawings. Any construction job needs a permit, and a permit needs plans. Today they hire a structural engineer. That costs $800-$3,000 and takes 4-5 days per project.

Then the waiting starts. The engineer draws what was asked for and often does not check the city's building code. Cities often reject plans that miss local building codes, which adds more delay. As the founder explained it, the city has 10 days to answer each submission, and every correction starts the 10 days again. The contractor has to explain each new delay to the homeowner.

## What the Client Knew

The founder works in this industry. Homeowners send him the scope of a job, photos, videos and the house survey, and he passes them to an engineer. Before he worked with an engineer, he drew plans on paper and sent them to the city himself. He knew rules that no outside developer would guess, and each one became part of the product:

- Building code changes from city to city. So the address comes first. NALO loads that city's rules before it asks anything else, and it stops a user whose city is not covered yet.
- Every project type has its own questions. For a patio cover: attached or freestanding, the roof type, how it ties in to the house, the size. So the form changes with the project type.
- A technical answer cannot be guessed. So nothing is filled in for the user. Every field is required and comes with a short explanation in plain words.
- Cities send corrections. So the user uploads the city's notes and NALO revises the plan.
- NALO does not file the permit. The user downloads the plan set and submits it to the city.

## Solution

We are building an AI SaaS that creates permit plans in minutes. The user enters an address, fills in a guided form and uploads site photos. The system generates a 7-sheet, AutoCAD-style permit plan set as a PDF. It also creates photorealistic 3D renders of the finished project from several angles. A knowledge base of local city building codes checks the project during intake.

The work runs in two stages. The proof of concept covers one project type, a patio cover. The MVP adds more project types, a contractor dashboard, subscriptions and payments.

## Results

The proof of concept takes a user from the intake form to a permit-style plan set and 3D renders on one preview page. The product goal is a plan set in under 5 minutes for $89-$149, against days and thousands of dollars today. The first release focuses on Texas residential projects.

## How the Build Went

1. **First call.** The founder showed us his overview of the product, a sample permit plan and a first version he had started himself with AI tools.
2. **A draft in three days.** At the second call we presented a draft product document: address, code check, project type, form, photos, payment and corrections.
3. **Discovery.** Our business analyst went through the product with the founder, step by step. Discovery added what nobody had listed at the start: a stop for cities that are not covered, saved drafts, the corrections flow and an admin panel. It also showed what was missing: a database of city building codes. It became part of the plan for the MVP.
4. **Proof of concept first.** The full product was a big scope. So we proposed to prove the riskiest part before anything else: turning a form and a few photos into a permit-style plan set and 3D renders, for one project type. The founder agreed.
5. **Then the MVP.** The other project types, accounts, city checks and payments are built around the part that was proven first.

## Timeline

The first call was on 27 April 2026. The draft product document followed three days later, and Discovery ran through May. The founder approved the proof of concept on 29 May 2026, and development started in June. Today NALO is available in Texas.

If you know your own industry this well, see [how we build AI products with industry experts](/ai-mvp-development) and [what decides the cost of an AI MVP](/ai-mvp-development-cost).

## Stack

- **Frontend:** React
- **Backend:** Python, FastAPI, PostgreSQL, Redis, Celery, Docker
- **AI Generation:** LLM APIs with structured outputs
- **Code Checks:** RAG pipeline over local building codes
- **3D Renders:** AI image generation
- **Documents:** Automated PDF plan generation
- **Storage:** AWS S3
