---
title: 'UrbanView - AI GIS Platform for Urban Planning'
slug: urbanview-ai-gis-platform-for-urban-planning
order: 1
featured: 1
category: 'Real Estate'
client: 'Real Estate Startup'
summary: 'A public web map of Podgorica that shows what can be built on any plot. AI reads the planning PDFs, an expert reviews every value, and each number links to its source page.'
cover: /assets/img/projects/urbanview-ai-gis-platform-for-urban-planning.webp
coverAlt: 'Title card: UrbanView - AI GIS Platform for Urban Planning. Client: Real Estate Startup.'
date: 2026-12-02
website: https://urbanview.io/
videos:
  - https://youtu.be/owIW_cdJ9aw | 2:32 | Walkthrough of UrbanView | 1280x582
images:
  - /assets/img/projects/urbanview-ai-gis-platform-for-urban-planning/urbanview-parcel-planning-rules.webp | UrbanView map of Podgorica with one parcel selected and its planning parameters shown in a side panel | A parcel selected on the map, with its planning parameters
  - /assets/img/projects/urbanview-ai-gis-platform-for-urban-planning/urbanview-map-pick-a-parcel.webp | UrbanView map of Podgorica with the urban parcels a user can click | The map before a parcel is picked
---
## Client & The Problem

A client in Montenegro wanted to show people what they can build on any plot in Podgorica. The answers sit inside long planning PDFs that only experts can read. Buyers and investors had no quick way to check the rules for a plot or judge if a project would pay off. Adding a new plan to any map meant slow manual work.

## Solution

We built a public web map of Podgorica. A user finds a plot by address, map click or cadastral number. The map shows the zone and the planning parameters, such as land use, floors, coverage and floor area. Each value links to the exact page of the source plan. The app also gives a low, expected and high feasibility range, and the user can change the assumptions and see the numbers update. A guest can order an expert report and pay by bank transfer.

Behind the map is an admin tool. Staff upload planning PDFs, AI extracts the parameters, and a reviewer checks every item against the cited page. One button publishes the approved data to the map.

## Results

The proof of concept covers the full path from a planning PDF to a reviewed, published plot on the map. Every number on the map can be traced to its source page. Nothing goes live without expert review. The same upload, review and publish steps can be reused to add new plans and new cities.

If you know your own industry this well, see [how we build AI products with industry experts](/ai-mvp-development) and [what decides the cost of an AI MVP](/ai-mvp-development-cost).

## Stack

- **Frontend:** Next.js, TypeScript, Tailwind, shadcn/ui, Mapbox GL JS, PMTiles, PDF.js
- **Backend:** FastAPI, PostGIS, Celery, Redis
- **AI Extraction:** PyMuPDF + LLM structured outputs
- **GIS:** GDAL, Shapely, tippecanoe, QGIS
- **Auth:** Auth.js magic-link login with admin, reviewer and expert roles
- **Payments:** Bank-transfer orders with an admin payment queue
