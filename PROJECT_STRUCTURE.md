# Project Structure & File Organization

## 📁 Root Directory Files

```
graphql-with-jwt/
├── .env                          # Environment variables (local)
├── .env.example                  # Environment template for reference
├── .eslintrc.js                  # ESLint configuration
├── .gitignore                    # Git ignore rules
├── .prettierrc                   # Prettier formatting config
├── jest.config.js                # Jest testing configuration
├── package.json                  # NPM dependencies and scripts
├── README.md                     # Main documentation
├── SETUP_GUIDE.md                # Installation and setup guide
├── ARCHITECTURE.md               # Architecture and design patterns
├── GRAPHQL_EXAMPLES.md           # Complete GraphQL examples
├── PROJECT_STRUCTURE.md          # This file
├── tsconfig.json                 # TypeScript configuration
└── pnpm-lock.yaml               # PNPM lockfile (auto-generated)
```

## 📂 Source Code Structure

```
src/
├── main.ts                       # Application entry point
├── app.module.ts                 # Root NestJS module
│
├── config/
│   └── database.config.ts        # Database configuration service
│
├── database/
│   └── seeders/
│       └── seed.ts               # Database seed script
│
└── modules/
    ├── auth/                     # Authentication module
    │   ├── auth.module.ts        # Module definition
    │   ├── dto/
    │   │   ├── auth.input.ts     # Login/Signup input DTOs
    │   │   └── auth.output.ts    # Auth response DTOs
    │   ├── guards/
    │   │   └── jwt.guard.ts      # JWT protection guard
    │   ├── repositories/
    │   │   └── user.repository.ts # User data access
    │   ├── resolvers/
    │   │   └── auth.resolver.ts  # Auth GraphQL operations
    │   ├── services/
    │   │   ├── auth.service.ts   # Authentication logic
    │   │   └── auth.service.spec.ts # Service tests
    │   └── strategies/
    │       └── jwt.strategy.ts    # Passport JWT strategy
    │
    └── library/                  # Library management module
        ├── library.module.ts      # Module definition
        ├── dto/
        │   ├── author.dto.ts      # Author response DTO
        │   ├── book.dto.ts        # Book response DTO
        │   ├── book-category.dto.ts # Category response DTO
        │   ├── user.dto.ts        # User response DTO
        │   └── inputs/
        │       ├── author.input.ts # Author mutation inputs
        │       ├── book.input.ts   # Book mutation inputs
        │       └── book-category.input.ts # Category inputs
        ├── entities/
        │   ├── author.entity.ts   # Author database entity
        │   ├── book.entity.ts     # Book database entity
        │   ├── book-borrow.entity.ts # Borrow record entity
        │   ├── book-category.entity.ts # Category entity
        │   └── user.entity.ts     # User database entity
        ├── repositories/
        │   ├── author.repository.ts # Author data access
        │   ├── book.repository.ts   # Book data access
        │   └── book-category.repository.ts # Category data access
        ├── resolvers/
        │   ├── author.resolver.ts  # Author GraphQL operations
        │   ├── book.resolver.ts    # Book GraphQL operations
        │   └── book-category.resolver.ts # Category operations
        └── services/
            ├── author.service.ts   # Author business logic
            ├── book.service.ts     # Book business logic
            ├── book.service.spec.ts # Book service tests
            └── book-category.service.ts # Category business logic
```

## 📄 File Descriptions

### Configuration Files

| File | Purpose |
|------|---------|
| `.env` | Local environment variables (DO NOT commit) |
| `.env.example` | Template for environment variables |
| `.eslintrc.js` | ESLint rules for code quality |
| `.prettierrc` | Code formatting rules |
| `jest.config.js` | Testing framework configuration |
| `tsconfig.json` | TypeScript compiler options |
| `package.json` | Dependencies and NPM scripts |

### Documentation Files

| File | Purpose |
|------|---------|
| `README.md` | Main API documentation |
| `SETUP_GUIDE.md` | Installation and deployment guide |
| `ARCHITECTURE.md` | Design patterns and architecture explanation |
| `GRAPHQL_EXAMPLES.md` | Comprehensive GraphQL query examples |
| `PROJECT_STRUCTURE.md` | This file - project organization |

### Source Files

#### Entry Point
- **main.ts**: NestJS app bootstrap, port listening

#### Configuration
- **app.module.ts**: Root module with imports
- **config/database.config.ts**: Database connection configuration

#### Authentication Module
- **auth.module.ts**: Module registration
- **auth/services/auth.service.ts**: Signup, login, token generation
- **auth/resolvers/auth.resolver.ts**: GraphQL auth operations
- **auth/strategies/jwt.strategy.ts**: Passport JWT validation
- **auth/guards/jwt.guard.ts**: Request protection decorator
- **auth/repositories/user.repository.ts**: User database operations
- **auth/dto/auth.input.ts**: SignupInput, LoginInput types
- **auth/dto/auth.output.ts**: AuthPayload response type

#### Library Module

**Entities** (Database Models):
- **entities/user.entity.ts**: User account
- **entities/book.entity.ts**: Book catalog item
- **entities/author.entity.ts**: Book author
- **entities/book-category.entity.ts**: Book category/genre
- **entities/book-borrow.entity.ts**: Borrow transaction record

**Repositories** (Data Access):
- **repositories/book.repository.ts**: Book CRUD operations
- **repositories/author.repository.ts**: Author CRUD operations
- **repositories/book-category.repository.ts**: Category CRUD

**Services** (Business Logic):
- **services/book.service.ts**: Book operations & validation
- **services/author.service.ts**: Author operations
- **services/book-category.service.ts**: Category operations

**Resolvers** (GraphQL API):
- **resolvers/book.resolver.ts**: Books queries, mutations, subscriptions
- **resolvers/author.resolver.ts**: Authors queries, mutations
- **resolvers/book-category.resolver.ts**: Categories queries, mutations

**DTOs** (Type Definitions):
- **dto/book.dto.ts**: Book response type
- **dto/author.dto.ts**: Author response type
- **dto/book-category.dto.ts**: Category response type
- **dto/user.dto.ts**: User response type
- **dto/inputs/book.input.ts**: CreateBookInput, UpdateBookInput
- **dto/inputs/author.input.ts**: CreateAuthorInput, UpdateAuthorInput
- **dto/inputs/book-category.input.ts**: CreateBookCategoryInput, etc.

#### Database
- **database/seeders/seed.ts**: Initial data population script

## 🔀 Data Flow

### Query Flow (Read Operations)

```
GraphQL Query
    ↓
Resolver (converts input)
    ↓
Service (business logic)
    ↓
Repository (database query)
    ↓
TypeORM Entity
    ↓
PostgreSQL
    ↓
TypeORM Entity
    ↓
Repository (maps to object)
    ↓
Service (processes)
    ↓
Resolver (maps to DTO)
    ↓
GraphQL Response
```

### Mutation Flow (Write Operations)

```
GraphQL Mutation
    ↓
Input Validation (class-validator)
    ↓
Resolver receives validated input
    ↓
Service validates business rules
    ↓
Repository creates/updates record
    ↓
Database transaction
    ↓
Publish event (if subscription)
    ↓
Return updated object
```

### Subscription Flow (Real-time)

```
Mutation creates book
    ↓
Service completes
    ↓
Publish event: pubSub.publish('BOOK_ADDED', { bookAdded })
    ↓
Subscription listeners notified
    ↓
WebSocket message sent to subscribers
    ↓
Client receives update
```

## 🧪 Testing Files

All test files follow the naming convention: `*.spec.ts`

| File | Tests |
|------|-------|
| `auth/services/auth.service.spec.ts` | Auth service (signup, login, validate) |
| `library/services/book.service.spec.ts` | Book service CRUD operations |

**Add more tests for:**
- Resolvers
- Repositories
- Additional services
- Integration tests

## 📦 Dependencies Organization

### Core NestJS
```json
{
  "@nestjs/common": "Core framework",
  "@nestjs/core": "Core functionality",
  "@nestjs/platform-express": "Express integration"
}
```

### GraphQL
```json
{
  "@nestjs/graphql": "NestJS GraphQL module",
  "@nestjs/apollo": "Apollo Server driver",
  "@apollo/server": "Apollo Server",
  "graphql": "GraphQL library"
}
```

### Database
```json
{
  "@nestjs/typeorm": "TypeORM integration",
  "typeorm": "ORM library",
  "pg": "PostgreSQL driver"
}
```

### Authentication
```json
{
  "@nestjs/jwt": "JWT handling",
  "@nestjs/passport": "Passport integration",
  "passport": "Auth middleware",
  "passport-jwt": "JWT strategy",
  "argon2": "Password hashing with Argon2",
}
```

### Real-time
```json
{
  "graphql-subscriptions": "Pub/Sub system",
  "graphql-ws": "GraphQL WebSocket",
  "ws": "WebSocket library"
}
```

### Validation
```json
{
  "class-validator": "Input validation",
  "class-transformer": "DTO transformation"
}
```

## 🔑 Key Concepts

### Entities vs DTOs

- **Entities**: Database representation, with TypeORM decorators
- **DTOs**: GraphQL representation, with @ObjectType/@InputType

### Services vs Repositories

- **Services**: Business logic, validation, coordination
- **Repositories**: Data access, query building, database operations

### Resolvers

- **Queries**: Read operations (no data modification)
- **Mutations**: Write operations (create, update, delete)
- **Subscriptions**: Real-time event streams

### Guards

- **JwtGuard**: Protects resolvers requiring authentication
- Applied with @UseGuards(JwtGuard) decorator

## 🚀 Deployment Checklist

- [ ] Update .env with production values
- [ ] Generate new JWT_SECRET
- [ ] Change database credentials
- [ ] Set NODE_ENV=production
- [ ] Build: `pnpm build`
- [ ] Test: `pnpm test`
- [ ] Run: `pnpm start:prod`
- [ ] Set up monitoring/logging
- [ ] Configure backups
- [ ] SSL/TLS certificates

## 📚 Related Documentation

- **README.md** - API overview and quick start
- **SETUP_GUIDE.md** - Detailed setup instructions
- **ARCHITECTURE.md** - Design decisions and patterns
- **GRAPHQL_EXAMPLES.md** - API usage examples

---

**Total Files:** ~40 source files + configuration
**Lines of Code:** ~2000+
**Test Coverage:** Ready for expansion
