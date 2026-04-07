# API Specifications

Complete reference for the Library Management GraphQL API.

## 📋 API Overview

- **Protocol**: GraphQL over HTTP & WebSocket
- **Base URL**: `http://localhost:3000/graphql`
- **WebSocket URL**: `ws://localhost:3000/graphql`
- **Authentication**: JWT Bearer Token
- **Response Format**: JSON

## 🔐 Authentication

### JWT Token Structure

```
Header: {
  "alg": "HS256",
  "typ": "JWT"
}

Payload: {
  "sub": "user-id",
  "email": "user@example.com",
  "iat": 1234567890,
  "exp": 1234654290
}
```

### Usage

Include in Authorization header:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Token Expiration

- Access Token: 7 days (configurable)
- Refresh Token: 30 days

## 📊 Data Types

### Scalar Types

| Type | Format | Example |
|------|--------|---------|
| `ID` | UUID | `550e8400-e29b-41d4-a716-446655440000` |
| `String` | Text | `"The Great Gatsby"` |
| `Int` | 32-bit integer | `5` |
| `Boolean` | true/false | `true` |
| `DateTime` | ISO 8601 | `2024-01-15T10:30:00Z` |

### Object Types

#### User
```graphql
type User {
  id: ID!
  email: String!
  firstName: String!
  lastName: String!
  fullName: String!
  isActive: Boolean!
  createdAt: DateTime!
  updatedAt: DateTime!
}
```

#### Book
```graphql
type Book {
  id: ID!
  title: String!
  description: String
  isbn: String!
  totalCopies: Int!
  availableCopies: Int!
  publicationYear: Int
  publisher: String
  author: Author!
  category: BookCategory!
  createdAt: DateTime!
  updatedAt: DateTime!
}
```

#### Author
```graphql
type Author {
  id: ID!
  firstName: String!
  lastName: String!
  fullName: String!
  biography: String
  dateOfBirth: DateTime
  nationality: String
  books: [Book!]!
  createdAt: DateTime!
  updatedAt: DateTime!
}
```

#### BookCategory
```graphql
type BookCategory {
  id: ID!
  name: String!
  description: String
  books: [Book!]!
  createdAt: DateTime!
  updatedAt: DateTime!
}
```

#### AuthPayload
```graphql
type AuthPayload {
  accessToken: String!
  refreshToken: String!
  user: User!
}
```

## 🔍 Root Query

```graphql
type Query {
  # Books
  books: [Book!]!
  book(id: ID!): Book!

  # Authors
  authors: [Author!]!
  author(id: ID!): Author!

  # Categories
  bookCategories: [BookCategory!]!
  bookCategory(id: ID!): BookCategory!

  # Auth (Protected)
  me: User!
}
```

## ✏️ Root Mutation

```graphql
type Mutation {
  # Auth
  signup(signupInput: SignupInput!): AuthPayload!
  login(loginInput: LoginInput!): AuthPayload!

  # Books
  createBook(createBookInput: CreateBookInput!): Book!
  updateBook(id: ID!, updateBookInput: UpdateBookInput!): Book!
  deleteBook(id: ID!): Boolean!

  # Authors
  createAuthor(createAuthorInput: CreateAuthorInput!): Author!
  updateAuthor(id: ID!, updateAuthorInput: UpdateAuthorInput!): Author!
  deleteAuthor(id: ID!): Boolean!

  # Categories
  createBookCategory(createBookCategoryInput: CreateBookCategoryInput!): BookCategory!
  updateBookCategory(id: ID!, updateBookCategoryInput: UpdateBookCategoryInput!): BookCategory!
  deleteBookCategory(id: ID!): Boolean!
}
```

## 📡 Subscriptions

```graphql
type Subscription {
  # Books
  bookAdded: Book!
}
```

## 📥 Input Types

### SignupInput
```graphql
input SignupInput {
  email: String!             # Valid email format
  firstName: String!         # Min length 1
  lastName: String!          # Min length 1
  password: String!          # Min length 8
}
```

### LoginInput
```graphql
input LoginInput {
  email: String!             # Valid email format
  password: String!          # Raw password
}
```

### CreateBookInput
```graphql
input CreateBookInput {
  title: String!             # Book title
  description: String        # Optional book description
  isbn: String!              # Unique ISBN
  totalCopies: Int!          # Min 1
  publicationYear: Int        # Optional year
  publisher: String          # Optional publisher
  authorId: ID!              # Must exist
  categoryId: ID!            # Must exist
}
```

### UpdateBookInput
```graphql
input UpdateBookInput {
  title: String              # Optional
  description: String        # Optional
  isbn: String               # Optional (must be unique)
  totalCopies: Int           # Optional
  publicationYear: Int       # Optional
  publisher: String          # Optional
  authorId: ID               # Optional (must exist)
  categoryId: ID             # Optional (must exist)
}
```

### CreateAuthorInput
```graphql
input CreateAuthorInput {
  firstName: String!         # Min length 1
  lastName: String!          # Min length 1
  biography: String          # Optional
  dateOfBirth: DateTime      # Optional
  nationality: String        # Optional
}
```

### UpdateAuthorInput
```graphql
input UpdateAuthorInput {
  firstName: String          # Optional
  lastName: String           # Optional
  biography: String          # Optional
  dateOfBirth: DateTime      # Optional
  nationality: String        # Optional
}
```

### CreateBookCategoryInput
```graphql
input CreateBookCategoryInput {
  name: String!              # Unique category name
  description: String        # Optional
}
```

### UpdateBookCategoryInput
```graphql
input UpdateBookCategoryInput {
  name: String               # Optional (must be unique)
  description: String        # Optional
}
```

## ⚠️ Error Responses

### Error Structure

```json
{
  "errors": [
    {
      "message": "Error description",
      "extensions": {
        "code": "ERROR_CODE",
        "details": "Additional information"
      }
    }
  ]
}
```

### Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `UNAUTHENTICATED` | 401 | Missing or invalid JWT |
| `FORBIDDEN` | 403 | User not authorized |
| `NOT_FOUND` | 404 | Resource not found |
| `BAD_REQUEST` | 400 | Invalid input data |
| `CONFLICT` | 409 | Resource already exists |
| `VALIDATION_ERROR` | 400 | Data validation failed |
| `DATABASE_ERROR` | 500 | Database operation failed |
| `INTERNAL_SERVER_ERROR` | 500 | Unexpected server error |

### Example Errors

#### Authentication Required
```json
{
  "errors": [{
    "message": "Unauthorized",
    "extensions": {"code": "UNAUTHENTICATED"}
  }]
}
```

#### Validation Failed
```json
{
  "errors": [{
    "message": "email must be an email",
    "extensions": {"code": "BAD_REQUEST"}
  }]
}
```

#### Resource Not Found
```json
{
  "errors": [{
    "message": "Book with ID 123 not found",
    "extensions": {"code": "NOT_FOUND"}
  }]
}
```

#### Conflict/Duplicate
```json
{
  "errors": [{
    "message": "Category with name 'Fiction' already exists",
    "extensions": {"code": "CONFLICT"}
  }]
}
```

## 🔄 Rate Limiting

Currently not implemented. Will be added based on usage patterns.

## 📊 Pagination

Currently returns all results. Pagination will be added as needed.

Planned format:
```graphql
type PageInfo {
  hasNextPage: Boolean!
  hasPreviousPage: Boolean!
  startCursor: String
  endCursor: String
}

type BookConnection {
  edges: [BookEdge!]!
  pageInfo: PageInfo!
  totalCount: Int!
}

type BookEdge {
  node: Book!
  cursor: String!
}
```

## 🔍 Filtering & Sorting

Currently not fully implemented. Can be added per field:

```graphql
type Query {
  books(
    filter: BookFilter
    sort: BookSort
    pagination: PaginationInput
  ): [Book!]!
}

input BookFilter {
  title: String
  authorId: ID
  categoryId: ID
  isbn: String
}

input BookSort {
  field: SortField!
  direction: SortDirection!
}

enum SortField {
  TITLE
  PUBLICATION_YEAR
  CREATED_AT
}

enum SortDirection {
  ASC
  DESC
}
```

## 🏃 Performance Guidelines

### Query Optimization

1. **N+1 Prevention**: Resolvers use eager loading
2. **Field Selection**: Select only needed fields
3. **Connection Caching**: Use Apollo cache for repeated queries

### Recommended Practices

```graphql
# Good: Minimal fields
query {
  books {
    id
    title
  }
}

# Avoid: Unnecessary fields
query {
  books {
    id
    title
    description
    // ... many more fields
  }
}
```

## 📈 Metrics

The API tracks:
- Response times
- Error rates
- Query complexity
- User activity

## 🔐 Security Features

- JWT token validation
- Password hashing with Argon2
- Input validation and sanitization
- CORS enabled
- SQL injection protection (TypeORM)

## 🚀 Deployment Considerations

### Environment Variables

```env
DB_HOST=prod-db.example.com
DB_PORT=5432
DB_USERNAME=prod_user
DB_PASSWORD=secure_password
DB_NAME=library_prod

JWT_SECRET=generate-secure-random-string
JWT_EXPIRATION=7d

NODE_ENV=production
PORT=3000
```

### Database Requirements

- PostgreSQL 12+
- Connected with SSL in production
- Regular backups recommended
- Index on `isbn`, `email` fields

### Performance Settings

- Connection pooling: 10-20 connections
- Query timeout: 30 seconds
- Request timeout: 60 seconds

---

**Last Updated:** January 2024
**Version:** 1.0.0
