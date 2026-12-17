# 🔗 URL Shortener — Distributed System

<p align="center">
  <strong>A URL shortener built with Node.js, TypeScript, Redis, PostgreSQL, MongoDB and Apache Kafka.</strong>
</p>

<p align="center">
  <a href="https://github.com/imshekhuu/url-shortener-distributed-system">
    <img src="https://img.shields.io/badge/GitHub-Repository-black?logo=github" alt="GitHub repository" />
  </a>
  <img src="https://img.shields.io/badge/Node.js-TypeScript-green?logo=nodedotjs" alt="Node.js and TypeScript" />
  <img src="https://img.shields.io/badge/Apache-Kafka-black?logo=apachekafka" alt="Apache Kafka" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-blue?logo=postgresql" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Redis-Cache-red?logo=redis" alt="Redis" />
</p>

---

## 📖 Overview

A backend-focused URL shortener designed around performance, modular architecture and asynchronous event processing.

> **Core idea:** fast redirects with Redis caching, and click analytics decoupled through Kafka.

## ✨ Key Features

| Feature | Description |
| --- | --- |
| URL shortening | Generates unique short codes for long URLs |
| Authentication | JWT authentication and Google OAuth |
| Redis caching | Faster URL lookups |
| Kafka analytics | Asynchronous click-event processing |
| PostgreSQL | Stores URLs and analytics |
| MongoDB | Stores user and account data |
| Validation | Request validation with Zod |

## 🏗️ Architecture

```mermaid
flowchart LR
    A[Client] --> B[Express API]
    B --> C[Controllers and Services]
    C <-->|1. check cache| R[(Redis)]
    C <-->|2. on cache miss| P[(PostgreSQL)]
    C <-->|user accounts| M[(MongoDB)]
    C -->|click event| F[Kafka Producer]
    F --> G[[Kafka Broker]]
    G --> H[Kafka Consumer]
    H -->|save analytics| P
```

**Redirect flow**

1. The API looks up the short code in Redis.
2. On a cache miss, it reads from PostgreSQL and caches the result.
3. It publishes a click event to Kafka and redirects the user.
4. A consumer processes the event in the background and saves the analytics.

[Explore the interactive architecture →](https://gitdiagram.com/imshekhuu/url-shortener-distributed-system)

## 🛠️ Technology Stack

<p align="center">
  <img src="https://skillicons.dev/icons?i=nodejs,ts,express,postgres,mongodb,redis,kafka,docker,git" alt="Node.js, TypeScript, Express, PostgreSQL, MongoDB, Redis, Kafka, Docker, Git" />
</p>

## 📁 Project Structure

```text
.
├── docker-compose.yml
└── server/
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
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS)
- [pnpm](https://pnpm.io/)
- [Docker](https://www.docker.com/)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/imshekhuu/url-shortener-distributed-system.git
cd url-shortener-distributed-system

# 2. Start the services
docker compose up -d

# 3. Install dependencies
cd server
pnpm install
```

### Configuration

Create a `.env` file in `server/` with your database, Redis, Kafka, JWT and Google OAuth settings. Never commit this file.

### Run

```bash
pnpm dev
```

## 🧠 Engineering Concepts

- Layered architecture
- Repository pattern
- Cache-aside strategy
- Event-driven architecture
- Producer-consumer pattern
- Asynchronous processing
- Authentication and authorization
- Separate databases for separate concerns

## 🗺️ Roadmap

- [ ] Rate limiting
- [ ] Custom short URLs
- [ ] Advanced analytics dashboard
- [ ] Kafka retry and dead letter queue
- [ ] Load testing and benchmarking
- [ ] Monitoring and distributed tracing

---

<p align="center">
  <strong>Built with TypeScript, Redis, PostgreSQL, MongoDB and Kafka.</strong>
  <br />
  <a href="https://github.com/imshekhuu">GitHub Profile</a>
</p>
