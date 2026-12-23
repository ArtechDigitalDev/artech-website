---
title: 'The cheapest way to validate a SaaS? Don''t build one.'
slug: the-cheapest-way-to-validate-a-saas
date: 2026-06-10
updated: 2026-12-04
excerpt: 'Before building SaaS, validate the workflow manually or with an AI agent. Here''s exactly how we did it.'
cover: /assets/img/blog/the-cheapest-way-to-validate-a-saas/the-cheapest-way-to-validate-a-saas-cover.webp
coverAlt: 'Article cover with the title "The cheapest way to validate a SaaS? Don''t build one." and the Artech Digital logo.'
cardImage: /assets/img/blog/the-cheapest-way-to-validate-a-saas/the-cheapest-way-to-validate-a-saas-card.webp
cardImageAlt: 'LinkedIn graphic: "From duct tape to product", with the n8n workflow of the follow-up agent'
linkedinUrl: https://www.linkedin.com/posts/artech-digital_the-cheapest-way-to-validate-a-saas-dont-activity-7470410048033390592-8_3x
tags: [Product-market fit]
draft: false
---
Before building SaaS, validate the workflow manually or with an AI agent.
Here's exactly how we did it.

Our SaaS didn't start as a SaaS. It started as a simple AI agent built in n8n.
We built it in literally one week. Some custom code, nothing fancy.
The agent handled one job: follow-ups.

We mapped out every scenario where deals were quietly dying:
A client booked a call but never showed up.
A client showed up, and we needed to send a PRD draft before the second call.
We sent the PRD draft and got silence.
A client was "thinking about it" and asked us to follow up in a month.

Every one of those moments was a leak in the pipeline. The agent plugged them (You can see the actual n8n workflow in the image below 👇)

![The n8n workflow behind the follow-up agent](/assets/img/blog/the-cheapest-way-to-validate-a-saas/n8n-workflow.webp "The actual n8n workflow: one branch for each moment where a deal could go quiet.")

Why didn't we build the SaaS right away?
Because we didn't need a product yet. We needed proof.

First, we had to see actual results from the agent. Did it recover no-shows? Did it revive cold PRD threads? Did it bring back the "maybe later" clients?
It did.

But then a new problem appeared: we were constantly customizing the agent. New scenarios, new edge cases, new tweaks every week.
That's when we knew it was time to turn it into a SaaS.

![The finished SaaS: its Sequences screen listing follow-up sequences for each lead](/assets/img/blog/the-cheapest-way-to-validate-a-saas/saas-dashboard.webp "The SaaS product: one follow-up sequence per lead. Lead names are blurred.")

Even then, we didn't rush to market.
I tested the SaaS myself. I sent updates to the developer. We iterated like this for a month or two.

Only after that did I start inviting friends and people I know. People who run the same kind of business I do. People for whom these follow-ups actually matter.

This method is far more effective than jumping straight into building a SaaS.
Validating with an AI agent is dramatically cheaper. One week of building vs. months of development.

![Infographic: from duct tape to product. Week 1, an n8n agent built in 7 days for $0; month 2, the SaaS product. Validated first, built second](/assets/img/blog/the-cheapest-way-to-validate-a-saas/from-n8n-agent-to-saas-product.webp "Week 1, the agent. Month 2, the product.")

> **In the graphic:** From duct tape to product.
>
> - **Week 1, the agent, $0:** one messy n8n workflow, built in 7 days.
> - **Month 2, the product:** the SaaS, with one follow-up sequence per lead.
>
> Validated first. Built second.

The lesson is simple:
Don't build the product first. Build the workflow, prove it works, then productize it.
Your first version shouldn't be software. It should be evidence. ✅
