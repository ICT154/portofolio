---
title: 'Glup Management System: Decoupled Laravel API & Next.js retail app'
summary: An integrated coffee retail management platform separating a Laravel 11 admin and API backend from a Next.js seller application synchronized in real time over REST.
role: Web Application Developer (Backend Focus) · Footprint IT
timeframe: '2024 – 2025'
stack:
  - PHP
  - Laravel 11
  - Next.js
  - REST API
  - MySQL / MariaDB
featured: false
order: 3
draft: false
metrics:
  - label: Architecture
    value: Decoupled
    note: Admin API + seller web app
  - label: Backend
    value: Laravel 11
    note: Admin panel & REST API
  - label: Seller client
    value: Next.js
    note: Real-time API sync
---

<script>
  import Mermaid from '#lib/components/content/Mermaid.svelte';
</script>

## The problem

Coffee retail operations have two very different interfaces with different priorities: back-office administrators need catalog, inventory, pricing, and reporting controls, while front-line sellers need a fast, responsive point-of-sale interface that reflects current stock and prices without stale state.

Coupling both experiences into a single monolithic UI made frontend iteration slower and blurred the authorization boundary between administrative operations and seller actions.

## Constraints

- Admin management and seller operations had to stay synchronized in real time against one source of truth.
- Seller endpoints needed strict token authentication, payload validation, and role-scoped authorization.
- API contracts had to remain stable so the Next.js frontend and Laravel 11 backend could be deployed independently.

## Architecture

<Mermaid chart="flowchart LR; Admin[Admin Panel · Laravel 11] --> Core[Laravel 11 Domain & REST API]; Seller[Seller App · Next.js] -->|Authenticated REST API| Core; Core --> DB[(MySQL / MariaDB)]" caption="Decoupled admin and seller architecture over a shared Laravel 11 API" />

Laravel 11 acts as both the administrative control panel and the authoritative REST API layer over MySQL/MariaDB. The Next.js seller application consumes versioned, authenticated endpoints so sales transactions, menu updates, and inventory state stay synchronized in real time.

## Decisions

**One source of truth for business logic.** Pricing rules, transaction validation, and stock deduction live exclusively in the Laravel 11 backend rather than being duplicated in the Next.js client.

**Explicit API contracts between admin and seller.** Separating request validation, API resources, and role middleware ensures seller clients can only invoke seller-scoped operations while admin workflows remain isolated.

**Real-time synchronization over predictable REST flows.** Designing consistent response shapes and status codes keeps the Next.js client responsive and makes network retries or failure states straightforward to handle on unstable retail connections.

## Result

Glup Management System delivered a clean separation between administrative back-office control and front-line seller workflows, allowing both applications to evolve independently while keeping sales and inventory synchronized.

## What I would change

Adding idempotency keys on every seller checkout endpoint and formalizing the OpenAPI specification directly in CI would further harden the contract against flaky mobile or store networks.
