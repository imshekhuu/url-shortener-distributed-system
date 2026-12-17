URL Shortener — Distributed System

<p align="center">
  <strong>A scalable URL shortening system built with Node.js, TypeScript, Redis, PostgreSQL, MongoDB and Apache Kafka.</strong>
</p>
<p align="center">
  <a href="https://github.com/imshekhuu/url-shortener-distributed-system">
    <img src="https://img.shields.io/badge/GitHub-Repository-black?logo=github" />
  </a>
  <a href="https://gitdiagram.com/imshekhuu/url-shortener-distributed-system">
    <img src="https://gitdiagram.com/diagram-badge.svg" />
  </a>
  <img src="https://img.shields.io/badge/Node.js-TypeScript-green?logo=nodedotjs" />
  <img src="https://img.shields.io/badge/Apache-Kafka-black?logo=apachekafka" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-blue?logo=postgresql" />
  <img src="https://img.shields.io/badge/Redis-Cache-red?logo=redis" />
</p>

⸻

Overview

A backend-focused URL shortener designed around performance, modular architecture, and asynchronous event processing.

Core idea: Fast URL redirection with Redis caching and decoupled click analytics using Kafka.

Architecture

<p align="center">
  <a href="https://gitdiagram.com/imshekhuu/url-shortener-distributed-system">
    <img src="https://gitdiagram.com/diagram-badge.svg" alt="Explore Interactive Architecture" />
  </a>
</p>
<p align="center">
  <img src="./docs/system-architecture.png" alt="System Architecture" width="100%" />
</p>
<p align="center">
  <a href="https://gitdiagram.com/imshekhuu/url-shortener-distributed-system">
    <strong>Explore Interactive Architecture →</strong>
  </a>
</p>

Key Features

Feature	Description
URL Shortening	Generate unique short codes for long URLs
Authentication	JWT authentication and Google OAuth
Redis Caching	Faster URL lookups through caching
Kafka Analytics	Asynchronous click-event processing
PostgreSQL	Persistent URL and analytics storage
MongoDB	User/account data management
Validation	Request validation using Zod

How It Works

flowchart LR
    A[Client] --> B[Express API]
    B --> C[URL Controller]
    C --> D[PostgreSQL]
    C <--> E[Redis Cache]
    C --> F[Kafka Producer]
    F --> G[Kafka Broker]
    G --> H[Kafka Consumer]
    H --> I[Click Analytics]

Technology Stack

<p align="center">
  <img src="https://skillicons.dev/icons?i=nodejs,typescript,express,postgres,mongodb,redis,kafka,docker,git" />
</p>

Project Structure

server/
├── app/
├── controllers/
├── middleware/
├── model/
├── producers/
├── repository/
├── routes/
├── services/
├── shared/
├── utils/
├── validator/
└── server.ts
docs/
├── system-architecture.png
└── architecture.mmd

Getting Started

Prerequisites: Node.js, pnpm, Docker.

git clone https://github.com/imshekhuu/url-shortener-distributed-system.git
cd url-shortener-distributed-system
pnpm install
docker compose up -d
pnpm dev

Configure the required environment variables before starting the application.

Engineering Concepts

* Layered Architecture
* Repository Pattern
* Cache-Aside Strategy
* Event-Driven Architecture
* Producer-Consumer Pattern
* Asynchronous Processing
* Authentication & Authorization
* Database Separation

Future Improvements

* [ ]	Rate Limiting
* [ ]	Custom Short URLs
* [ ]	Advanced Analytics Dashboard
* [ ]	Kafka Retry & Dead Letter Queue
* [ ]	Load Testing & Benchmarking
* [ ]	Monitoring & Distributed Tracing

⸻

<p align="center">
  <strong>Built with TypeScript, Redis, PostgreSQL and Kafka.</strong>
  <br/>
  <a href="https://github.com/imshekhuu">GitHub Profile</a>
</p>