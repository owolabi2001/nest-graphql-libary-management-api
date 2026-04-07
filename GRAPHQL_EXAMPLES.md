# GraphQL API Examples & Use Cases

This document provides comprehensive examples for all GraphQL operations in the Library Management API.

## Table of Contents

1. [Authentication](#authentication)
2. [Book Operations](#book-operations)
3. [Author Operations](#author-operations)
4. [Category Operations](#category-operations)
5. [Subscriptions](#subscriptions)
6. [Error Handling](#error-handling)
7. [Best Practices](#best-practices)

## Authentication

### Signup - Create New User Account

**Purpose:** Register a new user in the system

```graphql
mutation Signup {
  signup(signupInput: {
    email: "john.doe@example.com"
    firstName: "John"
    lastName: "Doe"
    password: "SecurePass123!"
  }) {
    accessToken
    refreshToken
    user {
      id
      email
      firstName
      lastName
      fullName
      createdAt
    }
  }
}
```

**Response:**
```json
{
  "data": {
    "signup": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "email": "john.doe@example.com",
        "firstName": "John",
        "lastName": "Doe",
        "fullName": "John Doe",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    }
  }
}
```

**Error Cases:**
```graphql
# Email already registered
{
  "errors": [{
    "message": "Email already registered",
    "extensions": {"code": "BAD_REQUEST"}
  }]
}

# Invalid password (too short)
{
  "errors": [{
    "message": "password must be at least 8 characters long",
    "extensions": {"code": "BAD_REQUEST"}
  }]
}
```

### Login - Authenticate User

**Purpose:** Authenticate and get JWT tokens

```graphql
mutation Login {
  login(loginInput: {
    email: "john.doe@example.com"
    password: "SecurePass123!"
  }) {
    accessToken
    refreshToken
    user {
      id
      email
      fullName
      isActive
    }
  }
}
```

**Response:**
```json
{
  "data": {
    "login": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "email": "john.doe@example.com",
        "fullName": "John Doe",
        "isActive": true
      }
    }
  }
}
```

**Important:** Include the access token in subsequent requests:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Get Current User Profile

**Purpose:** Retrieve authenticated user's information

**Note:** This is a PROTECTED query - requires valid JWT token

```graphql
query GetMe {
  me {
    id
    email
    firstName
    lastName
    fullName
    isActive
    createdAt
    updatedAt
  }
}
```

**Response:**
```json
{
  "data": {
    "me": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "fullName": "John Doe",
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

---

## Book Operations

### Get All Books

**Purpose:** Retrieve all books in the library

```graphql
query GetAllBooks {
  books {
    id
    title
    description
    isbn
    totalCopies
    availableCopies
    publicationYear
    publisher
    createdAt
    author {
      id
      firstName
      lastName
      fullName
      nationality
    }
    category {
      id
      name
      description
    }
  }
}
```

**Response Example:**
```json
{
  "data": {
    "books": [
      {
        "id": "book-uuid-1",
        "title": "1984",
        "description": "A dark dystopian novel about totalitarianism",
        "isbn": "978-0451524935",
        "totalCopies": 5,
        "availableCopies": 3,
        "publicationYear": 1949,
        "publisher": "Secker & Warburg",
        "createdAt": "2024-01-15T10:30:00Z",
        "author": {
          "id": "author-uuid-1",
          "firstName": "George",
          "lastName": "Orwell",
          "fullName": "George Orwell",
          "nationality": "British"
        },
        "category": {
          "id": "category-uuid-1",
          "name": "Dystopian",
          "description": "Books depicting dark future societies"
        }
      }
    ]
  }
}
```

### Get Single Book by ID

**Purpose:** Retrieve detailed information about a specific book

```graphql
query GetBook {
  book(id: "550e8400-e29b-41d4-a716-446655440000") {
    id
    title
    description
    isbn
    totalCopies
    availableCopies
    publicationYear
    publisher
    author {
      id
      firstName
      lastName
      biography
      dateOfBirth
      nationality
    }
    category {
      id
      name
      description
    }
  }
}
```

### Create Book

**Purpose:** Add a new book to the library (Admin operation)

**Note:** Requires valid JWT token

```graphql
mutation CreateBook {
  createBook(createBookInput: {
    title: "The Great Gatsby"
    description: "A classic American novel about the Jazz Age"
    isbn: "978-0743273565"
    totalCopies: 8
    publicationYear: 1925
    publisher: "Scribner"
    authorId: "author-uuid-1"
    categoryId: "category-uuid-2"
  }) {
    id
    title
    isbn
    totalCopies
    availableCopies
    author {
      fullName
    }
    category {
      name
    }
  }
}
```

**Response:**
```json
{
  "data": {
    "createBook": {
      "id": "book-uuid-new",
      "title": "The Great Gatsby",
      "isbn": "978-0743273565",
      "totalCopies": 8,
      "availableCopies": 8,
      "author": {
        "fullName": "F. Scott Fitzgerald"
      },
      "category": {
        "name": "Classic Literature"
      }
    }
  }
}
```

### Update Book

**Purpose:** Modify book information

```graphql
mutation UpdateBook {
  updateBook(
    id: "550e8400-e29b-41d4-a716-446655440000"
    updateBookInput: {
      totalCopies: 12
      availableCopies: 12
      publisher: "Updated Publisher"
    }
  ) {
    id
    title
    totalCopies
    availableCopies
    publisher
    updatedAt
  }
}
```

### Delete Book

**Purpose:** Remove a book from the library

```graphql
mutation DeleteBook {
  deleteBook(id: "550e8400-e29b-41d4-a716-446655440000")
}
```

**Response:**
```json
{
  "data": {
    "deleteBook": true
  }
}
```

---

## Author Operations

### Get All Authors

**Purpose:** Retrieve all authors in the system

```graphql
query GetAllAuthors {
  authors {
    id
    firstName
    lastName
    fullName
    biography
    dateOfBirth
    nationality
    createdAt
    books {
      id
      title
      isbn
      publicationYear
    }
  }
}
```

**Response Example:**
```json
{
  "data": {
    "authors": [
      {
        "id": "author-uuid-1",
        "firstName": "George",
        "lastName": "Orwell",
        "fullName": "George Orwell",
        "biography": "English writer and journalist known for dystopian novels",
        "dateOfBirth": "1903-06-25",
        "nationality": "British",
        "createdAt": "2024-01-15T10:30:00Z",
        "books": [
          {
            "id": "book-uuid-1",
            "title": "1984",
            "isbn": "978-0451524935",
            "publicationYear": 1949
          },
          {
            "id": "book-uuid-2",
            "title": "Animal Farm",
            "isbn": "978-0451526342",
            "publicationYear": 1945
          }
        ]
      }
    ]
  }
}
```

### Get Single Author

**Purpose:** Get detailed author information with all their books

```graphql
query GetAuthor {
  author(id: "author-uuid-1") {
    id
    firstName
    lastName
    fullName
    biography
    books {
      id
      title
      totalCopies
      availableCopies
      category {
        name
      }
    }
  }
}
```

### Create Author

**Purpose:** Add a new author to the system

```graphql
mutation CreateAuthor {
  createAuthor(createAuthorInput: {
    firstName: "Agatha"
    lastName: "Christie"
    biography: "English mystery writer and author of detective novels"
    nationality: "British"
    dateOfBirth: "1890-01-15"
  }) {
    id
    firstName
    lastName
    fullName
    nationality
  }
}
```

### Update Author

**Purpose:** Update author information

```graphql
mutation UpdateAuthor {
  updateAuthor(
    id: "author-uuid-1"
    updateAuthorInput: {
      biography: "Updated biography with more details"
      nationality: "British"
    }
  ) {
    id
    fullName
    biography
    updatedAt
  }
}
```

### Delete Author

**Purpose:** Remove an author from the system

```graphql
mutation DeleteAuthor {
  deleteAuthor(id: "author-uuid-1")
}
```

---

## Category Operations

### Get All Book Categories

**Purpose:** Retrieve all book categories

```graphql
query GetCategories {
  bookCategories {
    id
    name
    description
    createdAt
    books {
      id
      title
      author {
        fullName
      }
    }
  }
}
```

### Get Single Category

**Purpose:** Get category details with all books in it

```graphql
query GetCategory {
  bookCategory(id: "category-uuid-1") {
    id
    name
    description
    books {
      id
      title
      totalCopies
      availableCopies
    }
  }
}
```

### Create Category

**Purpose:** Add a new book category

```graphql
mutation CreateCategory {
  createBookCategory(createBookCategoryInput: {
    name: "Science Fiction"
    description: "Books set in futuristic worlds and space"
  }) {
    id
    name
    description
  }
}
```

### Update Category

**Purpose:** Modify category information

```graphql
mutation UpdateCategory {
  updateBookCategory(
    id: "category-uuid-1"
    updateBookCategoryInput: {
      description: "Updated description for the category"
    }
  ) {
    id
    name
    description
    updatedAt
  }
}
```

### Delete Category

**Purpose:** Remove a category from the system

```graphql
mutation DeleteCategory {
  deleteBookCategory(id: "category-uuid-1")
}
```

---

## Subscriptions

### Subscribe to New Books

**Purpose:** Real-time notification when a new book is added to the library

**WebSocket Connection Required**

```graphql
subscription OnBookAdded {
  bookAdded {
    id
    title
    isbn
    totalCopies
    author {
      firstName
      lastName
      fullName
    }
    category {
      name
    }
    createdAt
  }
}
```

**Response (triggered when book is created):**
```json
{
  "type": "data",
  "id": "1",
  "payload": {
    "data": {
      "bookAdded": {
        "id": "book-uuid-new",
        "title": "A Brave New World",
        "isbn": "978-0060085236",
        "totalCopies": 5,
        "author": {
          "firstName": "Aldous",
          "lastName": "Huxley",
          "fullName": "Aldous Huxley"
        },
        "category": {
          "name": "Science Fiction"
        },
        "createdAt": "2024-01-20T14:30:00Z"
      }
    }
  }
}
```

**How to Subscribe (Using Apollo Client):**

```typescript
const subscription = gql`
  subscription OnBookAdded {
    bookAdded {
      id
      title
      author { fullName }
    }
  }
`;

client.subscribe({ query: subscription }).subscribe(
  result => console.log('New book:', result.data.bookAdded),
  error => console.error('Subscription error:', error)
);
```

---

## Error Handling

### Authentication Error

Requesting protected resource without token:

```graphql
query {
  me {
    id
    email
  }
}
```

**Without Authorization Header:**
```json
{
  "errors": [
    {
      "message": "Unauthorized",
      "extensions": {
        "code": "UNAUTHENTICATED"
      }
    }
  ]
}
```

### Validation Error

Invalid input data:

```graphql
mutation {
  signup(signupInput: {
    email: "invalid-email"
    firstName: "John"
    lastName: "Doe"
    password: "short"
  }) {
    accessToken
  }
}
```

**Response:**
```json
{
  "errors": [
    {
      "message": "email must be an email",
      "extensions": {"code": "BAD_REQUEST"}
    },
    {
      "message": "password must be at least 8 characters long",
      "extensions": {"code": "BAD_REQUEST"}
    }
  ]
}
```

### Resource Not Found

```graphql
query {
  book(id: "non-existent-id") {
    title
  }
}
```

**Response:**
```json
{
  "errors": [
    {
      "message": "Book with ID non-existent-id not found",
      "extensions": {"code": "NOT_FOUND"}
    }
  ]
}
```

### Conflict Error

Creating duplicate resource:

```graphql
mutation {
  createBookCategory(createBookCategoryInput: {
    name: "Science Fiction"
  }) {
    id
  }
}
```

**Response (if category already exists):**
```json
{
  "errors": [
    {
      "message": "Category with name 'Science Fiction' already exists",
      "extensions": {"code": "CONFLICT"}
    }
  ]
}
```

---

## Best Practices

### 1. Use Fields Selection for Performance

```graphql
# Good: Only request needed fields
query {
  books {
    id
    title
    isbn
  }
}

# Avoid: Requesting unused fields
query {
  books {
    id
    title
    description
    isbn
    totalCopies
    availableCopies
    # ... many more fields you don't need
  }
}
```

### 2. Always Include Error Handling

```typescript
const response = await apollo.query({
  query: gql`query { books { id } }`
});

if (response.errors) {
  // Handle errors appropriately
  console.error('GraphQL errors:', response.errors);
}
```

### 3. Use Fragments for Reusable Queries

```graphql
fragment BookDetails on BookDto {
  id
  title
  isbn
  totalCopies
  availableCopies
}

query GetAllBooks {
  books {
    ...BookDetails
    author { fullName }
  }
}

query GetSingleBook {
  book(id: "id") {
    ...BookDetails
    description
    publisher
  }
}
```

### 4. Handle Subscriptions Properly

Always unsubscribe when component unmounts:

```typescript
useEffect(() => {
  const subscription = client.subscribe({
    query: BOOK_ADDED_SUBSCRIPTION
  }).subscribe(
    next => setNewBook(next.data.bookAdded),
    error => setError(error)
  );

  return () => subscription.unsubscribe(); // Cleanup
}, []);
```

### 5. Implement Proper Authentication

Always include token in requests:

```typescript
const client = new ApolloClient({
  link: new HttpLink({
    uri: 'http://localhost:3000/graphql',
    headers: {
      authorization: `Bearer ${localStorage.getItem('accessToken')}`
    }
  })
});
```

---

**For more information, see README.md and ARCHITECTURE.md**
