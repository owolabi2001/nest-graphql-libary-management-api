# Quick Reference & Commands

Fast lookup for common commands and operations.

## 🚀 Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Start development server
pnpm start:dev

# 3. Visit GraphQL playground
# Open browser: http://localhost:3000/graphql
```

## 📦 Project Commands

### Development
```bash
pnpm start:dev          # Start with hot reload
pnpm start:debug        # Start in debug mode
pnpm start              # Standard start
pnpm start:prod         # Production build and start
```

### Building
```bash
pnpm build              # Compile TypeScript to JS
```

### Testing
```bash
pnpm test               # Run all tests
pnpm test:watch         # Run tests in watch mode
pnpm test:cov           # Generate coverage report
pnpm test:debug         # Debug tests
```

### Code Quality
```bash
pnpm lint               # Run ESLint
pnpm format             # Format with Prettier
```

### Database
```bash
pnpm seed               # Populate sample data
pnpm typeorm            # Run TypeORM CLI
pnpm migration:generate # Generate migration
pnpm migration:run      # Run migrations
pnpm migration:revert   # Revert last migration
```

## 🗂️ Project Initialization (One-time)

```bash
# Create new project
pnpm install

# Setup environment
cp .env.example .env

# Create database
createdb library_management

# Seed initial data
pnpm seed
```

## 🔑 Environment Variables

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=library_management

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRATION=7d

# App
NODE_ENV=development
PORT=3000
```

## 📊 File Locations

| What | Where |
|------|-------|
| Source code | `src/` |
| Tests | `src/**/*.spec.ts` |
| Database entities | `src/modules/library/entities/` |
| Services | `src/modules/*/services/` |
| Repositories | `src/modules/*/repositories/` |
| Resolvers | `src/modules/*/resolvers/` |
| DTOs | `src/modules/*/dto/` |

## 🔍 Common GraphQL Queries

### Get All Books
```graphql
{ books { id title isbn } }
```

### Get Single Book
```graphql
{ book(id: "uuid") { id title author { fullName } } }
```

### Get Current User
```graphql
{ me { id email fullName } }
```

### Create Book
```graphql
mutation {
  createBook(createBookInput: { title: "..." isbn: "..." authorId: "..." categoryId: "..." totalCopies: 1 }) {
    id
  }
}
```

## 🔐 Authentication Flow

1. **Signup**: Get access & refresh tokens
   ```graphql
   mutation { signup(signupInput: {...}) { accessToken user { id } } }
   ```

2. **Login**: Get tokens
   ```graphql
   mutation { login(loginInput: {...}) { accessToken user { id } } }
   ```

3. **Use Token**: Include in header
   ```
   Authorization: Bearer <accessToken>
   ```

4. **Protected Query**:
   ```graphql
   query { me { id email } }  # Requires token
   ```

## 🗄️ Database Operations

### Connect to Database
```bash
psql -U postgres library_management
```

### List Tables
```sql
\dt
```

### View Table Structure
```sql
\d books
```

### Query Data
```sql
SELECT * FROM books;
SELECT COUNT(*) FROM books;
```

### Clear Tables
```sql
DELETE FROM book_borrows;
DELETE FROM books;
DELETE FROM authors;
DELETE FROM book_categories;
DELETE FROM users;
```

## 📝 Create New Module

Quick template for adding a new feature:

### 1. Create Entity
```
src/modules/myfeature/entities/my-entity.entity.ts
```

### 2. Create Repository
```
src/modules/myfeature/repositories/my-entity.repository.ts
```

### 3. Create Service
```
src/modules/myfeature/services/my-entity.service.ts
```

### 4. Create Resolver
```
src/modules/myfeature/resolvers/my-entity.resolver.ts
```

### 5. Create DTOs
```
src/modules/myfeature/dto/my-entity.dto.ts
src/modules/myfeature/dto/inputs/my-entity.input.ts
```

### 6. Create Module
```
src/modules/myfeature/myfeature.module.ts
```

### 7. Import in App Module
Update `src/app.module.ts`

## 🐛 Debugging

### Enable Debug Logs
```typescript
// In app.module.ts
{
  logging: process.env.NODE_ENV === 'development',
  // ... other config
}
```

### TypeORM Query Logging
```typescript
{
  logging: ['query', 'error'],
  maxQueryExecutionTime: 1000,
}
```

### Use Debugger
```bash
pnpm start:debug
# Then open: chrome://inspect in Chrome
```

## 🚨 Troubleshooting

### Module not found
```bash
# Clear cache and reinstall
rm -rf dist node_modules
pnpm install
pnpm build
```

### Port already in use
```bash
# Kill process using port 3000
lsof -i :3000
kill -9 <PID>

# Or use different port
PORT=3001 pnpm start:dev
```

### Database connection failed
```bash
# Check PostgreSQL is running
brew services list | grep postgresql

# Test connection
psql -U postgres -d library_management -c "SELECT 1;"

# Check .env credentials
cat .env | grep DB_
```

### TypeScript errors
```bash
# Check for type errors
npx tsc --noEmit

# Rebuild
pnpm build
```

## 📚 Documentation Links

| Document | Purpose |
|----------|---------|
| README.md | Overview & introduction |
| SETUP_GUIDE.md | Installation & deployment |
| ARCHITECTURE.md | Design & principles |
| GRAPHQL_EXAMPLES.md | API usage examples |
| API_SPECIFICATION.md | Complete API reference |
| PROJECT_STRUCTURE.md | File organization |
| CONTRIBUTING.md | How to contribute |

## 🔑 Key Concepts Quick Reference

### DTOs
- **ObjectType**: GraphQL response objects
- **InputType**: GraphQL input objects
- **Validation**: class-validator decorators

### Services
- **@Injectable()**: Mark as service
- **Dependency Injection**: Constructor parameters
- **Error Handling**: Throw NestJS exceptions

### Repositories
- **@InjectRepository(Entity)**: Get repository
- **TypeORM Methods**: find, findOne, save, delete
- **Queries**: Custom methods for data access

### Resolvers
- **@Resolver()**: Register as resolver
- **@Query()**: Read operation
- **@Mutation()**: Write operation
- **@Subscription()**: Real-time operation
- **@UseGuards()**: Add authorization

## 🎯 Common Patterns

### Service Method
```typescript
async createBook(input: CreateBookInput): Promise<Book> {
  // Validate
  const author = await this.authorRepository.findById(input.authorId);
  if (!author) throw new NotFoundException('Author not found');
  
  // Create
  return this.bookRepository.create({
    ...input,
    author
  });
}
```

### Resolver Method
```typescript
@Mutation(() => BookDto)
async createBook(@Args('input') input: CreateBookInput): Promise<BookDto> {
  return this.bookService.createBook(input);
}
```

### Protected Resolver
```typescript
@Query(() => UserDto)
@UseGuards(JwtGuard)
async me(@Context() context: any): Promise<UserDto> {
  const user = context.req.user;
  return this.authService.validateUser(user.sub);
}
```

## 💡 Tips & Tricks

### Use Fragment for Reusable Fields
```graphql
fragment BookFields on Book {
  id title isbn author { fullName }
}

# Then use:
{ books { ...BookFields } }
```

### Always Include Errors in Tests
```typescript
expect(service.getBook('invalid')).rejects.toThrow(NotFoundException);
```

### Use Mock Factory for Tests
```typescript
const mockRepository = {
  findById: jest.fn(),
  create: jest.fn(),
};
```

### Enable Watch Mode for Development
```bash
pnpm start:dev  # Automatically restarts on file changes
```

---

**For detailed information, see the documentation files in the project root.**
