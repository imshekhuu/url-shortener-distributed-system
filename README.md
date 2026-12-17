URL Shortener – Distributed System

A scalable URL Shortener backend built using Node.js, TypeScript, Express.js, PostgreSQL, Redis, MongoDB, and Apache Kafka.

The project demonstrates backend engineering concepts including authentication, caching, database separation, asynchronous event processing, and distributed system architecture.

⸻

🏗️ System Architecture

Architecture Overview

Explore the interactive architecture: GitDiagram

Architecture Diagram (Mermaid)

The following diagram illustrates the application’s major components, their responsibilities, and interactions across the system.

flowchart TD
subgraph group_http["HTTP API"]
  node_server["Server startup<br/>[server.ts]"]
  node_app["Express app<br/>[app.ts]"]
  node_api_routes["API routes<br/>[apiRoute.ts]"]
end
subgraph group_accounts["Accounts"]
  node_auth_routes["Auth routes<br/>[authRoute.ts]"]
  node_user_controller["Account controller<br/>[userController.ts]"]
  node_user_validator["Account validation<br/>[uservalidator.ts]"]
  node_user_repository["Account repository<br/>[userRepository.ts]"]
  node_user_model["User model<br/>[userModel.ts]"]
  node_auth_middleware["JWT middleware<br/>[authMiddleware.ts]"]
end
subgraph group_shortlinks["Short Links"]
  node_url_routes["Short-link routes<br/>[urlRoute.ts]"]
  node_url_controller["Short-link controller"]
  node_url_validator["URL validation<br/>[urlValidator.ts]"]
  node_url_repository["Short-link repository"]
  node_code_generator["Code generator<br/>[generateCode.ts]"]
end
subgraph group_events["Click Analytics"]
  node_click_producer["Click producer<br/>[clickProducer.ts]"]
  node_consumer["Click consumer<br/>[consumer.ts]"]
  node_click_service["Click processor<br/>[click.service.ts]"]
end
subgraph group_infra["Infrastructure"]
  node_redis[("URL cache<br/>[redis.ts]")]
  node_postgres[("PostgreSQL connector<br/>[postgresDb.ts]")]
  node_mongo[("MongoDB connector<br/>[mongoDb.ts]")]
  node_kafka_config["Kafka client<br/>[kafka.ts]"]
  node_kafka["Kafka broker"]
  node_settings["Runtime settings<br/>[settingConfig.ts]"]
end
node_client(("API client"))
node_browser(("Redirect visitor"))
node_client -->|"sends requests"| node_server
node_server -->|"starts"| node_app
node_server -->|"connects"| node_mongo
node_server -->|"connects"| node_postgres
node_server -->|"connects"| node_click_producer
node_server -->|"checks settings"| node_settings
node_app -->|"mounts routes"| node_api_routes
node_api_routes -->|"dispatches"| node_auth_routes
node_api_routes -->|"dispatches"| node_url_routes
node_auth_routes -->|"routes requests"| node_user_controller
node_url_routes -->|"guards requests"| node_auth_middleware
node_url_routes -->|"routes requests"| node_url_controller
node_user_controller -->|"validates input"| node_user_validator
node_user_controller -->|"creates account"| node_user_repository
node_user_controller -->|"looks up user"| node_user_model
node_user_controller -->|"reads auth settings"| node_settings
node_user_repository -->|"saves account"| node_user_model
node_user_repository -.->|"persists via ODM"| node_mongo
node_auth_middleware -->|"reads auth settings"| node_settings
node_url_controller -->|"validates URL"| node_url_validator
node_url_controller -->|"creates link"| node_url_repository
node_url_repository -->|"reads and writes"| node_postgres
node_url_repository -->|"generates code"| node_code_generator
node_url_controller -->|"caches URL"| node_redis
node_url_controller -->|"looks up URL"| node_postgres
node_url_controller -->|"sends click event"| node_click_producer
node_click_producer -->|"uses producer"| node_kafka_config
node_kafka_config -.->|"publishes events"| node_kafka
node_kafka -->|"delivers events"| node_consumer
node_consumer -->|"uses consumer"| node_kafka_config
node_consumer -->|"processes events"| node_click_service
node_click_service -->|"records analytics"| node_postgres
node_mongo -->|"reads connection settings"| node_settings
node_postgres -->|"reads connection settings"| node_settings
node_url_controller -->|"redirects visitor"| node_browser
click node_server "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/server.ts"
click node_app "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/app/app.ts"
click node_api_routes "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/routes/apiRoute.ts"
click node_auth_routes "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/routes/v1/authRoute/authRoute.ts"
click node_url_routes "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/routes/v1/shortUrlRoute/urlRoute.ts"
click node_user_controller "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/controllers/userController.ts"
click node_user_validator "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/validator/uservalidator.ts"
click node_user_repository "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/repository/userRepository.ts"
click node_user_model "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/model/userModel.ts"
click node_auth_middleware "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/middleware/authMiddleware.ts"
click node_url_controller "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/controllers/shortUrlController.ts"
click node_url_validator "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/validator/urlValidator.ts"
click node_url_repository "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/repository/shortUrlRepository.ts"
click node_code_generator "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/utils/generateCode.ts"
click node_redis "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/shared/config/redis.ts"
click node_postgres "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/shared/Connections/postgresDb.ts"
click node_mongo "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/shared/Connections/mongoDb.ts"
click node_click_producer "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/producers/clickProducer.ts"
click node_kafka_config "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/shared/config/kafka.ts"
click node_consumer "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/consumer.ts"
click node_click_service "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/services/click.service.ts"
click node_settings "https://github.com/imshekhuu/url-shortener-distributed-system/blob/main/server/src/shared/config/settingConfig.ts"
classDef toneNeutral fill:#f8fafc,stroke:#334155,stroke-width:1.5px,color:#0f172a
classDef toneBlue fill:#dbeafe,stroke:#2563eb,stroke-width:1.5px,color:#172554
classDef toneAmber fill:#fef3c7,stroke:#d97706,stroke-width:1.5px,color:#78350f
classDef toneMint fill:#dcfce7,stroke:#16a34a,stroke-width:1.5px,color:#14532d
classDef toneRose fill:#ffe4e6,stroke:#e11d48,stroke-width:1.5px,color:#881337
classDef toneIndigo fill:#e0e7ff,stroke:#4f46e5,stroke-width:1.5px,color:#312e81
classDef toneTeal fill:#ccfbf1,stroke:#0f766e,stroke-width:1.5px,color:#134e4a
class node_server,node_app,node_api_routes,node_client toneBlue
class node_auth_routes,node_user_controller,node_user_validator,node_user_repository,node_user_model,node_auth_middleware toneAmber
class node_url_routes,node_url_controller,node_url_validator,node_url_repository,node_code_generator toneMint
class node_click_producer,node_consumer,node_click_service toneRose
class node_redis,node_postgres,node_mongo,node_kafka_config,node_kafka,node_settings,node_browser toneIndigo

⸻

🚀 Key Features

* URL Shortening: Converts long URLs into compact, shareable short URLs.
* Unique Code Generation: Generates unique short codes for URL identification.
* Authentication: JWT-based authentication and Google OAuth integration.
* Redis Caching: Caches URL mappings to reduce repeated database lookups.
* Click Analytics: Tracks URL clicks through asynchronous event processing.
* Kafka Integration: Uses Kafka producer-consumer architecture for click events.
* Database Separation: PostgreSQL for URL data and MongoDB for user/account data.
* Request Validation: Uses Zod to validate incoming API requests.
* Layered Architecture: Separates routes, controllers, repositories, services, and infrastructure.

⸻

⚙️ Core System Workflows

1. URL Creation Workflow

1. Client submits a long URL through the API.
2. Request reaches the URL route.
3. Authentication middleware verifies the user when required.
4. Controller validates the request using Zod.
5. A unique short code is generated.
6. URL mapping is saved in PostgreSQL.
7. API returns the generated short URL.

2. URL Redirection Workflow

1. Visitor accesses the short URL.
2. Request reaches the short-link controller.
3. Redis is checked for the URL mapping.
4. If the URL exists in Redis, the cached value is retrieved.
5. Otherwise, PostgreSQL is queried.
6. The retrieved URL can be cached for future requests.
7. Visitor is redirected to the original destination.
8. A click event is published to Kafka.

3. Click Analytics Workflow

1. Click producer creates an analytics event.
2. Event is published through the Kafka client.
3. Kafka broker distributes the event.
4. Consumer receives the event.
5. Click service processes the event.
6. Analytics data is persisted in PostgreSQL.

⸻

🛠️ Technology Stack

Category	Technologies
Runtime	Node.js
Language	TypeScript
Backend Framework	Express.js
Authentication	JWT, Google OAuth
Validation	Zod
Relational Database	PostgreSQL
Document Database	MongoDB
Caching	Redis
Message Broker	Apache Kafka
Containerization	Docker
Package Manager	pnpm

⸻

🧠 Engineering Concepts Demonstrated

* Layered Architecture
* REST API Design
* Repository Pattern
* Separation of Concerns
* Authentication and Authorization
* Cache-Aside Caching Strategy
* Event-Driven Architecture
* Asynchronous Processing
* Producer-Consumer Pattern
* Database Integration
* Distributed System Fundamentals

⸻

📐 Design Decisions

Design Decision	Engineering Reason
Redis caching	Reduce repeated database reads for frequently accessed URLs
Kafka messaging	Decouple click analytics from the redirect request
PostgreSQL	Store structured URL mappings and analytics records
MongoDB	Manage user/account documents
TypeScript	Improve type safety and maintainability
Repository Layer	Separate persistence logic from business logic
Zod	Validate API inputs at application boundaries

⸻

📂 Project Structure

url-shortener-distributed-system/
│
├── server/
│   └── src/
│       ├── app/
│       │   └── app.ts
│       │
│       ├── controllers/
│       │   ├── userController.ts
│       │   └── shortUrlController.ts
│       │
│       ├── consumer.ts
│       │
│       ├── middleware/
│       │   └── authMiddleware.ts
│       │
│       ├── model/
│       │   └── userModel.ts
│       │
│       ├── producers/
│       │   └── clickProducer.ts
│       │
│       ├── repository/
│       │   ├── userRepository.ts
│       │   └── shortUrlRepository.ts
│       │
│       ├── routes/
│       │   ├── apiRoute.ts
│       │   └── v1/
│       │       ├── authRoute/
│       │       └── shortUrlRoute/
│       │
│       ├── services/
│       │   └── click.service.ts
│       │
│       ├── shared/
│       │   ├── config/
│       │   │   ├── redis.ts
│       │   │   ├── kafka.ts
│       │   │   └── settingConfig.ts
│       │   │
│       │   └── Connections/
│       │       ├── postgresDb.ts
│       │       └── mongoDb.ts
│       │
│       ├── utils/
│       │   └── generateCode.ts
│       │
│       ├── validator/
│       │   ├── uservalidator.ts
│       │   └── urlValidator.ts
│       │
│       └── server.ts
│
├── docs/
│   ├── system-architecture.png
│   └── architecture.mmd
│
├── docker-compose.yml
├── package.json
├── pnpm-workspace.yaml
└── README.md

⸻

⚡ Scalability Considerations

The architecture demonstrates several approaches that can support future scaling:

* Caching: Redis can reduce database pressure for frequently accessed URLs.
* Asynchronous Processing: Kafka separates analytics processing from the redirect request path.
* Independent Components: Modular application layers make future service extraction easier.
* Database Separation: Different storage systems handle different data responsibilities.
* Horizontal Scaling: Stateless API instances can be scaled behind a load balancer, with appropriate shared infrastructure.

⸻

🔮 Future Improvements

* [ ]	Rate limiting and abuse prevention.
* [ ]	Custom short URL aliases.
* [ ]	URL expiration and lifecycle management.
* [ ]	Advanced analytics dashboard.
* [ ]	Kafka retry and dead-letter queue handling.
* [ ]	Idempotent click-event processing.
* [ ]	Load testing and performance benchmarking.
* [ ]	Monitoring and distributed tracing.
* [ ]	API documentation with Swagger/OpenAPI.

⸻

📊 Performance Benchmarks

Performance measurements will be added after load testing.

Metric	Result
Average redirect latency	To be measured
P95 redirect latency	To be measured
Requests per second	To be measured
Redis cache hit ratio	To be measured
Kafka event processing throughput	To be measured

⸻

💻 Getting Started

Prerequisites

* Node.js
* pnpm
* Docker and Docker Compose
* PostgreSQL
* MongoDB
* Redis
* Kafka

Installation

git clone https://github.com/imshekhuu/url-shortener-distributed-system.git
cd url-shortener-distributed-system
pnpm install

Environment Configuration

Create the required environment configuration files based on the variables used in your application.

Do not commit credentials, API secrets, or database passwords.

Start Infrastructure

docker compose up -d

Start Application

Use the development script defined in your package.json:

pnpm dev

⸻

📌 Repository Links

* GitHub Repository: url-shortener-distributed-system
* Interactive Architecture: GitDiagram

⸻

👨‍💻 Author

Divya Singh

GitHub: @imshekhuu