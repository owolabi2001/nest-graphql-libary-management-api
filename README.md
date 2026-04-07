# Library Management System - GraphQL API

A comprehensive NestJS GraphQL API for a Library Management System with JWT authentication, TypeORM database integration, and real-time subscriptions using graphql-ws.

## 🎯 Features

- ✅ **GraphQL API** with Query, Mutation, and Subscription support
- ✅ **JWT Authentication** using Passport strategy
- ✅ **JWT on GraphQL resolvers** — `BookResolver`, `AuthorResolver`, `BookCategoryResolver`, and `AuthResolver` use `@UseGuards(JwtGuard)` (class-level). **`signup`** and **`login`** stay public via `@Public()`.
- ✅ **TypeORM with PostgreSQL** for robust data persistence
- ✅ **GraphQL Subscriptions** for real-time events
- ✅ **Repository Pattern** for clean data access layer
- ✅ **Service Layer** for business logic separation
- ✅ **Input/Output DTOs** for type safety
- ✅ **Error Handling** with proper exception management
- ✅ **Database Seeding** with sample data
- ✅ **SOLID Principles** - Clean and maintainable code

## 🛠️ Tech Stack

- **Framework**: NestJS 10.x
- **API**: GraphQL (Apollo Server)
- **Authentication**: Passport + JWT + Argon2
- **Database**: PostgreSQL + TypeORM
- **Real-time**: graphql-ws
- **Package Manager**: pnpm
- **Language**: TypeScript

## 📦 Project Structure

```
src/
├── modules/
│   ├── auth/                    # Authentication module
│   │   ├── dto/
│   │   │   ├── auth.input.ts   # Login/Signup inputs
│   │   │   └── auth.output.ts  # Auth response
│   │   ├── decorators/
│   │   │   └── public.decorator.ts  # @Public() — skip JWT (signup/login)
│   │   ├── guards/
│   │   │   └── jwt.guard.ts    # Global JWT guard (APP_GUARD) + GraphQL/WS support
│   │   ├── repositories/
│   │   │   └── user.repository.ts
│   │   ├── resolvers/
│   │   │   └── auth.resolver.ts
│   │   ├── services/
│   │   │   └── auth.service.ts
│   │   ├── strategies/
│   │   │   └── jwt.strategy.ts
│   │   └── auth.module.ts
│   │
│   └── library/                 # Library management module
│       ├── dto/
│       │   ├── author.dto.ts
│       │   ├── book.dto.ts
│       │   ├── book-category.dto.ts
│       │   ├── user.dto.ts
│       │   └── inputs/          # Input DTOs for mutations
│       ├── entities/
│       │   ├── author.entity.ts
│       │   ├── book.entity.ts
│       │   ├── book-borrow.entity.ts
│       │   ├── book-category.entity.ts
│       │   └── user.entity.ts
│       ├── repositories/        # Data access layer
│       │   ├── author.repository.ts
│       │   ├── book.repository.ts
│       │   └── book-category.repository.ts
│       ├── resolvers/           # GraphQL resolvers
│       │   ├── author.resolver.ts
│       │   ├── book.resolver.ts
│       │   └── book-category.resolver.ts
│       ├── services/            # Business logic
│       │   ├── author.service.ts
│       │   ├── book.service.ts
│       │   └── book-category.service.ts
│       └── library.module.ts
│
├── config/
│   ├── database.config.ts       # TypeORM options factory (injectable)
│   └── database.module.ts       # Exports DatabaseConfigService for TypeOrmModule.forRootAsync
│
├── nest-cli.json                # Nest CLI (clean dist, tsconfig.build.json)
├── tsconfig.build.json          # Build excludes tests; extends tsconfig.json
│
├── database/
│   └── seeders/
│       └── seed.ts              # Database seed script
│
├── app.module.ts                # Root module
├── main.ts                      # Application entry point
└── ...
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.x
- PostgreSQL 12+
- pnpm (or npm/yarn)

### Installation

1. **Install Dependencies**
```bash
pnpm install
```

**pnpm 10+ and Argon2:** This repo lists `argon2` under `package.json` → `pnpm.onlyBuiltDependencies` so its install script can compile or fetch native binaries. If you see `Cannot find module ... argon2.node`, run `pnpm install --force` once, or approve builds with `pnpm approve-builds`.

2. **Configure Environment Variables**

Create a `.env` file in the root directory (template provided in `.env.example`):

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=library_management

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRATION=7d

# Application Configuration
NODE_ENV=development
PORT=3000
```

3. **Database Setup**

Ensure PostgreSQL is running and create the database:

```bash
createdb library_management
```

4. **Run Database Seed**

```bash
pnpm seed
```

This will populate your database with:
- 4 Authors (Orwell, Rowling, Asimov, Tolkien)
- 4 Book Categories (Science Fiction, Fantasy, Dystopian, Young Adult)
- 8 Sample Books

### Development

Start the development server with hot reload:

```bash
pnpm start:dev
```

The GraphQL endpoint will be available at: `http://localhost:3000/graphql`

## 📚 GraphQL Examples

### Authorization (read this first)

Almost every GraphQL operation requires authentication:

- **No token:** `signup`, `login` only.
- **Bearer token required:** all other queries, mutations, **`subscription bookAdded`**, and **`@ResolveField`** resolvers (e.g. `Author.books`, `BookCategory.books`).

Send the access token from login/signup in the **HTTP header**:

`Authorization: Bearer <access_token>`

In **Apollo Sandbox / GraphQL Playground**, open the **HTTP Headers** (or Headers) panel and paste:

```json
{ "Authorization": "Bearer YOUR_TOKEN_HERE" }
```

For **graphql-ws** subscriptions, pass the same value in **connection params**, for example:

```json
{ "Authorization": "Bearer YOUR_TOKEN_HERE" }
```

(alternatively `accessToken` without the `Bearer ` prefix).

### Authentication

#### Signup
```graphql
mutation {
  signup(signupInput: {
    email: "user@example.com"
    firstName: "John"
    lastName: "Doe"
    password: "securePassword123"
  }) {
    accessToken
    refreshToken
    user {
      id
      email
      firstName
      lastName
    }
  }
}
```

#### Login
```graphql
mutation {
  login(loginInput: {
    email: "user@example.com"
    password: "securePassword123"
  }) {
    accessToken
    refreshToken
    user {
      id
      email
      firstName
      lastName
      fullName
    }
  }
}
```

#### Get Current User (Protected)
```graphql
query {
  me {
    id
    email
    firstName
    lastName
    fullName
  }
}
```

Same `Authorization: Bearer <token>` header as for all other protected operations.

### Books

#### Get All Books
```graphql
query {
  books {
    id
    title
    isbn
    totalCopies
    availableCopies
    publicationYear
    author {
      id
      firstName
      lastName
      fullName
    }
    category {
      id
      name
    }
  }
}
```

#### Get Single Book
```graphql
query {
  book(id: "book-uuid") {
    id
    title
    description
    isbn
    totalCopies
    availableCopies
    author {
      id
      fullName
      biography
    }
    category {
      id
      name
    }
  }
}
```

#### Create Book
```graphql
mutation {
  createBook(createBookInput: {
    title: "The Great Gatsby"
    description: "A classic American novel"
    isbn: "978-0743273565"
    totalCopies: 5
    publicationYear: 1925
    publisher: "Scribner"
    authorId: "author-uuid"
    categoryId: "category-uuid"
  }) {
    id
    title
    isbn
  }
}
```

#### Update Book
```graphql
mutation {
  updateBook(
    id: "book-uuid"
    updateBookInput: {
      totalCopies: 10
      availableCopies: 10
    }
  ) {
    id
    title
    totalCopies
    availableCopies
  }
}
```

#### Delete Book
```graphql
mutation {
  deleteBook(id: "book-uuid")
}
```

### Authors

#### Get All Authors
```graphql
query {
  authors {
    id
    firstName
    lastName
    fullName
    biography
    nationality
    books {
      id
      title
      isbn
    }
  }
}
```

#### Create Author
```graphql
mutation {
  createAuthor(createAuthorInput: {
    firstName: "F. Scott"
    lastName: "Fitzgerald"
    biography: "American writer and novelist"
    nationality: "American"
    dateOfBirth: "1896-09-24"
  }) {
    id
    fullName
  }
}
```

#### Update Author
```graphql
mutation {
  updateAuthor(
    id: "author-uuid"
    updateAuthorInput: {
      biography: "Updated biography"
    }
  ) {
    id
    fullName
    biography
  }
}
```

### Book Categories

#### Get All Categories
```graphql
query {
  bookCategories {
    id
    name
    description
    books {
      id
      title
    }
  }
}
```

#### Create Category
```graphql
mutation {
  createBookCategory(createBookCategoryInput: {
    name: "Romance"
    description: "Romantic novels and love stories"
  }) {
    id
    name
  }
}
```

### Real-time Subscriptions

#### Subscribe to New Books
```graphql
subscription {
  bookAdded {
    id
    title
    author {
      firstName
      lastName
    }
    category {
      name
    }
  }
}
```

Connect with a client that supports **`graphql-ws`**. You must send a **valid JWT** in connection params (same rules as the **Authorization (read this first)** section above); the server builds a synthetic request for Passport from `Authorization` / `accessToken`.

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) with **Passport JWT** and a **global guard**:

1. **`signup` / `login`** — marked with `@Public()`; no JWT required.
2. **Everything else** — each GraphQL resolver class uses **`@UseGuards(JwtGuard)`** so every query, mutation, subscription, and **`@ResolveField`** on that class runs JWT validation unless the method has **`@Public()`**.
3. **HTTP:** `Authorization: Bearer <access_token>` (see `jwt.strategy.ts` / `ExtractJwt.fromAuthHeaderAsBearerToken()`).
4. **WebSocket subscriptions:** token via `connectionParams` (wired in `app.module.ts` GraphQL `context`).

To expose an operation without auth, add the `@Public()` decorator from `src/modules/auth/decorators/public.decorator.ts` to that resolver method (use sparingly).

**Modules:** `LibraryModule` imports **`AuthModule`** so `JwtGuard` is available to library resolvers. `AppModule` loads **`AuthModule` before `LibraryModule`** so auth is initialized first.

**TypeORM bootstrap:** `DatabaseConfigService` lives in `DatabaseModule` and is imported into `TypeOrmModule.forRootAsync({ imports: [...] })` so Nest can inject it in the TypeORM dynamic module context.

**Database seed:** `pnpm seed` uses `NestFactory.createApplicationContext` and `getDataSourceToken()` from `@nestjs/typeorm` to obtain the default `DataSource` (not the string `'DataSource'`).

### Token Structure

```javascript
{
  sub: "user-id",      // User ID
  email: "user@example.com",
  iat: 1234567890,     // Issued at
  exp: 1234654290      // Expiration
}
```

## 📖 Database Schema

### Users Table
- `id` (UUID): Primary key
- `email` (String): Unique email
- `firstName` (String): First name
- `lastName` (String): Last name
- `password` (String): Hashed password
- `isActive` (Boolean): Account status
- `createdAt` (Timestamp): Creation date
- `updatedAt` (Timestamp): Last update date

### Authors Table
- `id` (UUID): Primary key
- `firstName` (String): First name
- `lastName` (String): Last name
- `biography` (Text): Author biography
- `dateOfBirth` (Date): Date of birth
- `nationality` (String): Author nationality
- `createdAt` (Timestamp): Creation date
- `updatedAt` (Timestamp): Last update date

### BookCategories Table
- `id` (UUID): Primary key
- `name` (String): Unique category name
- `description` (Text): Category description
- `createdAt` (Timestamp): Creation date
- `updatedAt` (Timestamp): Last update date

### Books Table
- `id` (UUID): Primary key
- `title` (String): Book title
- `description` (Text): Book description
- `isbn` (String): Unique ISBN
- `totalCopies` (Int): Total copies in library
- `availableCopies` (Int): Currently available copies
- `publicationYear` (Int): Year of publication
- `publisher` (String): Publisher name
- `authorId` (UUID): Foreign key to Author
- `categoryId` (UUID): Foreign key to BookCategory
- `createdAt` (Timestamp): Creation date
- `updatedAt` (Timestamp): Last update date

### BookBorrows Table
- `id` (UUID): Primary key
- `borrowDate` (Timestamp): When book was borrowed
- `dueDate` (Timestamp): Due date for return
- `returnDate` (Timestamp): Actual return date
- `status` (Enum): ACTIVE, RETURNED, OVERDUE
- `userId` (UUID): Foreign key to User
- `bookId` (UUID): Foreign key to Book
- `createdAt` (Timestamp): Creation date
- `updatedAt` (Timestamp): Last update date

## 🏗️ Architecture Principles

### Single Responsibility Principle (SRP)
Each class has a single responsibility:
- **Repositories**: Data access only
- **Services**: Business logic only
- **Resolvers**: GraphQL handling only
- **DTOs**: Data validation and transformation

### DRY (Don't Repeat Yourself)
- Reusable repository methods
- Common error handling
- Shared validation rules
- Abstract parent entities

### Separation of Concerns
- Database layer (repositories)
- Business logic layer (services)
- Presentation layer (resolvers)
- Input/Output contracts (DTOs)

## 🧪 Testing

Run the test suite:

```bash
# Unit tests
pnpm test

# Watch mode
pnpm test:watch

# Coverage
pnpm test:cov
```

## 🧹 Code Quality

Format code with Prettier:
```bash
pnpm format
```

Lint code with ESLint:
```bash
pnpm lint
```

## 🐛 Troubleshooting

### Database Connection Issues

Ensure PostgreSQL is running:
```bash
# macOS with Homebrew
brew services start postgresql

# Or connect with custom credentials
# Update .env file with correct DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD
```

### Module Not Found Errors

Clear build cache and reinstall:
```bash
rm -rf dist node_modules
pnpm install
pnpm build
```

### GraphQL Type Errors

Ensure all `@ObjectType()` and `@Field()` decorators are properly applied to DTO classes.

### GraphQL returns `Unauthorized` for every query

JWT is enforced on resolver classes via **`JwtGuard`**. Call **`login`** or **`signup`** first, then send **`Authorization: Bearer <access_token>`** on all other operations (including introspection-heavy playground usage).

### Argon2 native module missing (`argon2.node`)

Usually pnpm blocked install scripts. This project sets `pnpm.onlyBuiltDependencies` to include `argon2`. Run **`pnpm install --force`** or **`pnpm rebuild argon2`**. On very new Node versions, prefer **Node 20 or 22 LTS** if builds still fail.

### `Nest can't resolve DatabaseConfigService` / TypeORM options

Ensure `DatabaseModule` is listed in `TypeOrmModule.forRootAsync({ imports: [ConfigModule, DatabaseModule], ... })` and that `DatabaseConfigService` is **not** only in `AppModule.providers` without being imported into that async factory (see current `app.module.ts`).

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | Database host | localhost |
| `DB_PORT` | Database port | 5432 |
| `DB_USERNAME` | Database user | postgres |
| `DB_PASSWORD` | Database password | postgres |
| `DB_NAME` | Database name | library_management |
| `JWT_SECRET` | JWT signing secret | your-super-secret-jwt-key... |
| `JWT_EXPIRATION` | Token expiration time | 7d |
| `NODE_ENV` | Environment | development |
| `PORT` | Server port | 3000 |

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Please ensure:
1. Code follows SOLID principles
2. Services and repositories are used appropriately
3. DTOs are used for type safety
4. Error handling is consistent
5. Code is formatted with Prettier
6. ESLint passes without errors

---

**Built with ❤️ using NestJS and GraphQL**
