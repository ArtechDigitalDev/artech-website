---
title: 'Athletico - AI Video Review for Soccer'
slug: athletico-ai-video-review-for-soccer
order: 2
category: 'Sports'
client: 'Sports Tech Startup'
summary: 'A web app that gives referees in small soccer leagues low-cost video review. Computer vision checks offside and goal incidents and returns a verdict with a confidence score.'
cover: /assets/img/projects/athletico-ai-video-review-for-soccer.webp
coverAlt: 'Title card: Athletico - AI Video Review for Soccer. Client: Sports Tech Startup.'
date: 2026-12-02
videos:
  - https://youtu.be/pG7x83SLkUo | 7:48 | Demo of Athletico Intelligence, the match review console
images:
  - /assets/img/projects/athletico-ai-video-review-for-soccer/athletico-league-admin-dashboard.webp | League admin dashboard with counts of leagues, teams, matches and users, a list of upcoming matches, quick actions and the three user roles | The league admin dashboard
  - /assets/img/projects/athletico-ai-video-review-for-soccer/athletico-league-details-form.webp | League details form with fields for league name, season label, default time zone and status | Setting up a league
---
## Client & The Problem

A founder who manages a Sunday soccer league wanted replay reviews for small leagues. Professional VAR systems cost hundreds of thousands of dollars. Amateur and semi-professional clubs have no replay tool at all. Disputes over goals and offsides are settled with no video to check.

## Solution

We built a web app that gives referees low-cost video review using the league's own cameras. A referee triggers an Offside or Goal check. The system cuts a short clip of the incident and runs computer vision on it. It detects the players and the ball, works out the offside line, and returns a verdict with a confidence score and a diagram. Clips and snapshots are saved to the cloud for review during and after the match.

We started with a pilot on match video to prove the main risk first: computer vision accuracy from a single camera.

## Results

The app is live. The pilot computer vision model is trained on a set of match scenarios. The client is buying better cameras for next season to reach full accuracy. The pilot showed that the core review flow works before any spend on live-streaming infrastructure.

If you know your own industry this well, see [how we build AI products with industry experts](/ai-mvp-development) and [what decides the cost of an AI MVP](/ai-mvp-development-cost).

## Stack

- **Frontend:** React
- **Backend:** Python, FastAPI, PostgreSQL, Redis, Celery, Docker
- **Computer Vision:** YOLO player and ball detection, OpenCV, homography for offside geometry
- **Video:** FFmpeg clip extraction
- **Real-time:** WebSockets for live review status
- **Storage:** AWS S3 with signed URLs
