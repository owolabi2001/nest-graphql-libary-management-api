# Setup & Deployment Guide

This guide walks you through setting up the Library Management GraphQL API from scratch.

## Prerequisites Check

Verify you have all required tools installed:

```bash
# Check Node.js version (should be >= 18)
node --version

# Check PostgreSQL is installed
postgres --version

# Check pnpm is installed
pnpm --version
```

## Step 1: PostgreSQL Setup

### macOS with Homebrew

```bash
# Install PostgreSQL if not already installed
brew install postgresql@15

# Start PostgreSQL service
brew services start postgresql@15

# Verify PostgreSQL is running
brew services list | grep postgresql
```

### macOS with Docker

```bash
# Pull PostgreSQL image
docker pull postgres:15-alpine

# Run PostgreSQL container
docker run --name library-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_DB=library_management \
  -p 5432:5432 \
  -d postgres:15-alpine

# Verify container is running
docker ps | grep library-db
```

### Linux (Ubuntu/Debian)

```bash
# Install PostgreSQL
sudo apt-get install postgresql postgresql-contrib

# Start PostgreSQL service
sudo systemctl start postgresql

# Verify status
sudo systemctl status postgresql
```

### Windows

1. Download installer from https://www.postgresql.org/download/windows/
2. Run the installer and follow the prompts
3. PostgreSQL service should start automatically

## Step 2: Database Initialization

### Create Database and User

```bash
# Connect to PostgreSQL
psql -U postgres

# Inside psql prompt, create database:
CREATE DATABASE library_management;

# Optional: Create dedicated user
CREATE USER library_user WITH PASSWORD 'your_secure_password';
ALTER ROLE library_user WITH CREATEDB;
GRANT ALL PRIVILEGES ON DATABASE library_management TO library_user;

# Exit psql
\q
```

Or use a single command:

```bash
createdb -U postgres library_management
```

## Step 3: Clone & Setup Project

```bash
# Navigate to project directory
cd /path/to/graphql-with-jwt

# Install dependencies
pnpm install

# If you see errors about missing argon2 native binaries (.node), run once:
# pnpm install --force
# (pnpm 10 may ignore dependency install scripts unless allowed; this repo sets
# package.json → pnpm.onlyBuiltDependencies to include "argon2".)

# Copy environment template
cp .env.example .env

# Update .env with your database credentials
# nano .env  # or use your preferred editor
```

## Step 4: Configure Environment Variables

Edit `.env` file:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=library_management

# JWT Configuration (Change in production!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRATION=7d

# Application Configuration
NODE_ENV=development
PORT=3000
```

## Step 5: Build Application

```bash
# Build the project
pnpm build

# This compiles TypeScript to JavaScript in the dist/ folder
```

## Step 6: Seed Database

```bash
# Run seed script to populate sample data
pnpm seed

# You should see:
# ✅ Created 4 authors
# ✅ Created 4 categories
# ✅ Created 8 books
# 🌱 Seed process completed successfully!
```

## Step 7: Start Development Server

```bash
# Start with hot reload
pnpm start:dev

# You should see:
# [NestFactory] Starting NestJS application...
# [InstanceLoader] TypeOrmModule dependencies initialized
# 🚀 Application is running on: http://localhost:3000/graphql
```

## Step 8: Access GraphQL Playground

Open your browser and navigate to:
```
http://localhost:3000/graphql
```

You should see the Apollo GraphQL Explorer interface.

### JWT and the playground (important)

The API enforces JWT with **`@UseGuards(JwtGuard)`** on each GraphQL resolver class. Only **`signup`** and **`login`** are marked **`@Public()`** and work **without** a token.

1. Run **`login`** (or **`signup`**) with no extra headers and copy `accessToken` from the response.
2. Open **HTTP Headers** (or **Headers**) in the playground and set:
   ```json
   { "Authorization": "Bearer PASTE_ACCESS_TOKEN_HERE" }
   ```
3. Run **`books`**, **`authors`**, **`me`**, mutations, etc. All of these require the header.

**Subscriptions (`bookAdded`):** your WebSocket client must send the token in **connection parameters**, e.g. `Authorization: Bearer <token>` or `accessToken: <token>` (see main README).

## Verify Setup with Test Queries

### 1. Log in (no auth header)

```graphql
mutation {
  login(loginInput: { email: "you@example.com", password: "your-password" }) {
    accessToken
  }
}
```

Use a user you created via `signup`, or create one first with `signup`.

### 2. Get All Books (requires JWT)

With **HTTP Headers** set to `Authorization: Bearer <accessToken>`:

```graphql
query {
  books {
    id
    title
    isbn
    author {
      firstName
      lastName
    }
  }
}
```

**Expected:** Returns your seeded books (e.g. 8 sample books if you ran `pnpm seed`)

### 3. Get All Authors (requires JWT)

```graphql
query {
  authors {
    id
    firstName
    lastName
    fullName
  }
}
```

**Expected:** Returns authors from the seed (e.g. 4)

### 4. Get All Categories (requires JWT)

```graphql
query {
  bookCategories {
    id
    name
    description
  }
}
```

**Expected:** Returns categories from the seed (e.g. 4)

## Production Deployment

### Environment Variables

Change critical settings before deploying:

```env
NODE_ENV=production
JWT_SECRET=generate-a-new-secure-random-string-here
JWT_EXPIRATION=7d

# Use production database
DB_HOST=prod-db-host.com
DB_PORT=5432
DB_USERNAME=prod_user
DB_PASSWORD=secure_password_here
DB_NAME=library_production
```

### Generate Secure JWT Secret

```bash
# On macOS/Linux
openssl rand -base64 32

# Or using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Build for Production

```bash
# Build optimized version
pnpm build

# Start production server
pnpm start:prod

# Or use process manager like PM2
npm install -g pm2
pm2 start dist/main.js --name "library-api"
```

### Docker Deployment

Create a `Dockerfile`:

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json pnpm-lock.yaml ./

RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .

RUN pnpm build

EXPOSE 3000

CMD ["pnpm", "start:prod"]
```

Build and run:

```bash
docker build -t library-api:latest .
docker run -p 3000:3000 \
  --env-file .env \
  --name library-api \
  library-api:latest
```

## Troubleshooting

### Port 3000 Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill the process (macOS/Linux)
kill -9 <PID>

# Or use different port in .env
PORT=3001
```

### Database Connection Failed

```bash
# Check PostgreSQL is running
brew services list | grep postgresql

# Check database exists
psql -l | grep library_management

# Check credentials in .env match PostgreSQL setup
```

### Node modules issues

```bash
# Clear everything and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Or clean build
pnpm install --frozen-lockfile
```

### Argon2: `Cannot find module ... argon2.node`

```bash
pnpm install --force
# or
pnpm rebuild argon2
```

Ensure `package.json` includes `pnpm.onlyBuiltDependencies` with `"argon2"`. Prefer **Node 20 or 22 LTS** if native builds fail on bleeding-edge Node.

### Seed script: `DataSource` / Nest provider errors

The seed uses `getDataSourceToken()` from `@nestjs/typeorm` and `createApplicationContext(AppModule)` — not `app.get('DataSource')`. Run **`pnpm seed`** from the project root after the app compiles and the database is reachable.

### GraphQL: `Unauthorized` on every operation except login/signup

Expected: add **`Authorization: Bearer <token>`** to playground headers after logging in. Library resolvers require this because they declare **`JwtGuard`** at class level.

### GraphQL playground not loading

- Check that `playground: true` is set in `GraphQLModule` configuration
- Verify Apollo Server is properly initialized
- Check console for any compilation errors

## Development Tools

### Useful Commands

```bash
# Format code
pnpm format

# Lint code
pnpm lint

# Run tests
pnpm test

# Watch mode tests
pnpm test:watch

# Coverage report
pnpm test:cov

# Debug mode
pnpm start:debug
```

### VS Code Extensions Recommended

- REST Client (for testing)
- GraphQL: Language Feature Support
- PostgreSQL Explorer
- Docker (if using Docker)
- ESLint
- Prettier - Code formatter

### Testing with GraphQL Client

#### Using cURL

```bash
curl -X POST http://localhost:3000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{"query":"query { books { id title } }"}'
```

#### Using GraphQL Client (Node.js)

```bash
npm install -g graphql-cli
graphql get-schema -e http://localhost:3000/graphql
```

## Next Steps

1. **Implement additional features** based on business requirements
2. **Tune authentication** — optional `@Public()` on specific resolvers if you need unauthenticated access beyond `signup`/`login`
3. **Create database migrations** for schema version control
4. **Set up CI/CD pipeline** (GitHub Actions, GitLab CI, etc.)
5. **Add comprehensive test coverage** for resolvers and services
6. **Implement logging and monitoring** (Winston, Sentry)
7. **Set up API documentation** (Swagger, GraphQL SDL)

## Additional Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [GraphQL Basics](https://graphql.org/learn/)
- [Apollo Server Documentation](https://www.apollographql.com/docs/apollo-server/)
- [TypeORM Documentation](https://typeorm.io/)
- [PostgreSQL Official Guide](https://www.postgresql.org/docs/)
- [JWT Introduction](https://jwt.io/introduction)

---

**Need help?** Check the main README.md for API examples and architecture overview.
