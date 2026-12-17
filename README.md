URL Shortener – Distributed System

A distributed URL shortening backend built with Node.js, TypeScript, Express.js, PostgreSQL, Redis, MongoDB, and Apache Kafka.

The project focuses on backend engineering concepts such as authentication, caching, database separation, asynchronous event processing, and scalable system architecture.

Architecture Overview

Explore the interactive architecture: GitDiagram – URL Shortener Distributed System

System Architecture Diagram

The following diagram represents the application’s major components, their responsibilities, and interactions across the system.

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

Architecture Components

Component	Responsibility
HTTP API	Handles incoming requests
Authentication	JWT-based request authentication
Account Management	User registration and account operations
URL Management	Short URL creation and lookup
Repository Layer	Database communication
Redis	URL caching
PostgreSQL	Short URL and analytics persistence
MongoDB	User/account persistence
Kafka Producer	Publishes click events
Kafka Consumer	Consumes click events
Click Service	Processes analytics events

Key Engineering Concepts

* Layered backend architecture
* REST API design
* JWT authentication and Google OAuth
* Repository pattern
* Input validation with Zod
* Cache-aside caching
* Event-driven architecture
* Asynchronous producer-consumer communication
* Relational and document database integration
* Distributed system fundamentals

Technology Stack

Category	Technology
Runtime	Node.js
Language	TypeScript
Backend	Express.js
Authentication	JWT, Google OAuth
Validation	Zod
Relational Database	PostgreSQL
Document Database	MongoDB
Cache	Redis
Message Broker	Apache Kafka
Containerization	Docker
Package Manager	pnpm

Engineering Focus

This project explores how backend components can work together to build a maintainable and scalable URL-shortening system.

The primary engineering focus is on:

1. Separating responsibilities across application layers.
2. Reducing repeated database reads through caching.
3. Decoupling analytics from the redirect request using asynchronous events.
4. Managing different types of application data with suitable databases.
5. Building maintainable APIs with TypeScript and validation.

Repository

GitHub: https://github.com/imshekhuu/url-shortener-distributed-system

Interactive Architecture: https://gitdiagram.com/imshekhuu/url-shortener-distributed-system