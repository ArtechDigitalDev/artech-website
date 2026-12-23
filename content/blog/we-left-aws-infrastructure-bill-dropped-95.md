---
title: 'We left AWS. Our infrastructure bill dropped 95%.'
slug: we-left-aws-infrastructure-bill-dropped-95
date: 2026-05-19
excerpt: 'Last month, our entire production infrastructure cost us $34.86. Not per server. Not per project. Total.'
cover: /assets/img/blog/we-left-aws-infrastructure-bill-dropped-95/we-left-aws-infrastructure-bill-dropped-95-cover.webp
coverAlt: 'Article cover with the title "We left AWS. Our infrastructure bill dropped 95%." and the Artech Digital logo.'
cardImage: /assets/img/blog/we-left-aws-infrastructure-bill-dropped-95/hetzner-data-center.webp
cardImageAlt: 'A Hetzner data center building with the Hetzner logo on its front'
linkedinUrl: https://www.linkedin.com/posts/artech-digital_we-left-aws-our-infrastructure-bill-dropped-activity-7462515233388019712-Ac1T
tags: [Infrastructure costs]
draft: false
---
Last month, our entire production infrastructure cost us $34.86.
Not per server. Not per project. Total.
4 cloud servers running 4 production products

The whole bill from Hetzner: $34.86. 🧾
For context, a single t3.medium on AWS in the same month would have cost us more than that by itself.

![A Hetzner data center building with the Hetzner logo on its front](/assets/img/blog/we-left-aws-infrastructure-bill-dropped-95/hetzner-data-center.webp "Hetzner now hosts all four of our production products.")

Here's the part most agencies don't want to talk about.
For years, we ran client and internal infrastructure on AWS and Azure because that's what "serious" companies were supposed to do.
The reality was different.

Even after we deleted projects, we kept getting billed. We'd shut down instances, remove load balancers, clean up storage. And every month, another $20–$30 charge would show up.

NAT gateways we forgot about. Snapshots no one needed. Log groups quietly burning money. Services we never knowingly turned on.
The only thing that actually stopped the bleeding was closing the account entirely.
That's not a pricing model. That's a trap.

Multiply that by every client we ever onboarded, every test environment, every "we'll clean it up later" project, and the number gets uncomfortable fast.
So we moved.

We migrated our internal products and a large portion of our client workloads to Hetzner.
The result wasn't a small optimization. It was a different category of expense.
A CX23 server: $4.99/month
A CX33: $7.99/month
A CX43 running our AI intake stack: $13.99/month
20 TB of traffic included on each

No surprise charges. No "you forgot to delete this gateway" tax. No support ticket required to understand the invoice.
The pricing matches the bill. The bill matches reality.

Most clients don't need hyperscaler infrastructure. They need fast, stable, predictable compute. They need an invoice they can read in 10 seconds. They need to scale without the platform quietly scaling its margin against them.

For the 10% of workloads that genuinely require AWS or Azure (specific managed services, compliance zones, etc.), we still use them.
For the other 90%, the honest answer is:
Hetzner for compute
Cloudflare for the edge
Object storage where it actually makes sense

That stack runs the same software, serves the same users, and costs 10–20x less.

Your infrastructure bill is a business decision, not a technical one.
If your monthly cloud spend has a comma in it and your traffic doesn't, something is wrong.

If you can't cancel a service without "closing the account," that's not a service. 
We didn't save money by being clever. We saved money by refusing to confuse "expensive" with "professional."
$34.86 last month.

Same uptime. Same performance. Same clients.
The future of infrastructure isn't bigger. It's saner. 🥂
