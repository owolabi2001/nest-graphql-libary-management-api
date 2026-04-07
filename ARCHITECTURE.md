# Architecture & Design Patterns

This document explains the architectural decisions and design patterns used in the Library Management GraphQL API.

## Overview

The application follows a **layered architecture** with clean separation of concerns:

```
┌─────────────────────────────────────────┐
│     GraphQL Resolvers (API Layer)      │
├─────────────────────────────────────────┤
│       Services (Business Logic)         │
├─────────────────────────────────────────┤
│   Repositories (Data Access Layer)      │
├─────────────────────────────────────────┤
│    TypeORM Entities (Database)          │
├─────────────────────────────────────────┤
│    PostgreSQL (Data Persistence)        │
└─────────────────────────────────────────┘
```

## Layer Responsibilities

### 1. GraphQL Resolvers (Presentation Layer)

**Location:** `src/modules/*/resolvers/`

**Responsibility:** Handle GraphQL queries, mutations, and subscriptions

**Key Points:**
- Receive resolver arguments and context
- Call appropriate service methods
- Transform data using DTOs
- Return properly typed GraphQL responses
- Handle GraphQL-specific operations

**Example:**
```typescript
@Resolver(() => BookDto)
export class BookResolver {
  @Query(() => [BookDto])
  async books(): Promise<BookDto[]> {
    return this.bookService.getAllBooks();
  }

  @Mutation(() => BookDto)
  async createBook(@Args('createBookInput') input: CreateBookInput) {
    return this.bookService.createBook(input);
  }

  @Subscription(() => BookDto)
  bookAdded(): AsyncIterator<{ bookAdded: BookDto }> {
    return this.pubSub.asyncIterator('BOOK_ADDED_EVENT');
  }
}
```

**Best Practices:**
- Keep resolver logic minimal
- Don't perform business logic in resolvers
- Always use DTOs for type safety
- Implement proper error handling

### 2. Services (Business Logic Layer)

**Location:** `src/modules/*/services/`

**Responsibility:** Implement business logic and orchestrate data operations

**Key Points:**
- Validate input data
- Implement business rules
- Coordinate multiple repositories
- Handle errors and exceptions
- Implement transactions if needed

**Example:**
```typescript
@Injectable()
export class BookService {
  async createBook(createBookInput: CreateBookInput): Promise<Book> {
    // Validate author exists
    const author = await this.authorRepository.findById(createBookInput.authorId);
    if (!author) {
      throw new NotFoundException('Author not found');
    }

    // Validate ISBN uniqueness
    const existing = await this.bookRepository.findByIsbn(createBookInput.isbn);
    if (existing) {
      throw new BadRequestException('ISBN already exists');
    }

    // Create book
    return this.bookRepository.create({
      ...createBookInput,
      availableCopies: createBookInput.totalCopies,
      author,
    });
  }
}
```

**Best Practices:**
- Implement single responsibility principle
- Use dependency injection
- Throw appropriate exceptions
- Keep methods focused and testable
- Use repositories for data access

### 3. Repositories (Data Access Layer)

**Location:** `src/modules/*/repositories/`

**Responsibility:** Encapsulate database access logic

**Key Points:**
- Abstract TypeORM directly
- Provide simple, focused CRUD methods
- Handle complex queries
- Return domain objects only

**Example:**
```typescript
@Injectable()
export class BookRepository {
  constructor(
    @InjectRepository(Book)
    private repository: Repository<Book>,
  ) {}

  async findAll(): Promise<Book[]> {
    return this.repository.find({ relations: ['author', 'category'] });
  }

  async findById(id: string): Promise<Book> {
    return this.repository.findOne({
      where: { id },
      relations: ['author', 'category'],
    });
  }

  async create(bookData: Partial<Book>): Promise<Book> {
    const book = this.repository.create(bookData);
    return this.repository.save(book);
  }
}
```

**Best Practices:**
- Only expose methods needed by services
- Hide query complexity
- Use named methods instead of generic ones
- Always load required relations
- Keep repository focused on one entity

### 4. Entities (Domain Model)

**Location:** `src/modules/*/entities/`

**Responsibility:** Define database structure and relationships

**Key Points:**
- Use TypeORM decorators
- Define relationships clearly
- Add domain logic methods if appropriate

**Example:**
```typescript
@Entity('books')
export class Book {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @ManyToOne(() => Author, (author) => author.books)
  @JoinColumn({ name: 'authorId' })
  author: Author;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

### 5. DTOs (Data Transfer Objects)

**Location:** `src/modules/*/dto/`

**Responsibility:**
- **Object Types:** Define GraphQL response shapes
- **Input Types:** Define GraphQL mutation input shapes
- **Validation:** Include class-validator decorators

**Example:**
```typescript
@ObjectType()
export class BookDto {
  @Field(() => ID)
  id: string;

  @Field()
  title: string;

  @Field(() => AuthorDto)
  author: AuthorDto;
}

@InputType()
export class CreateBookInput {
  @Field()
  @IsString()
  title: string;

  @Field()
  @IsUUID()
  authorId: string;
}
```

**Benefits:**
- Type safety across layers
- Automatic validation
- Decouples API contract from database schema
- Easy API versioning

## Design Patterns Used

### 1. Dependency Injection (DI)

All dependencies are injected through constructor:

```typescript
@Injectable()
export class BookService {
  constructor(
    private bookRepository: BookRepository,
    private authorRepository: AuthorRepository,
  ) {}
}
```

**Benefits:**
- Easy testing (can inject mocks)
- Loose coupling between classes
- Easy to swap implementations
- Follows SOLID principles

### 2. Repository Pattern

Abstracts data access logic:

```typescript
// Service knows about repository, not TypeORM
const books = await this.bookRepository.findAll();

// Repository handles TypeORM details
async findAll(): Promise<Book[]> {
  return this.repository.find({ relations: ['author'] });
}
```

**Benefits:**
- Centralized data access logic
- Easy to test (mock repository)
- Decouples business logic from ORM
- Easy to change database later

### 3. Service Locator / Factory Pattern

NestJS modules provide services:

```typescript
@Module({
  providers: [BookService, BookRepository],
})
export class LibraryModule {}

// Automatically instantiated and injected
export class BookResolver {
  constructor(private bookService: BookService) {}
}
```

**Benefits:**
- Automatic instance management
- Lifecycle handling
- Dependency resolution

### 4. Decorator Pattern

Used extensively in NestJS:

```typescript
@Resolver()              // Marks class as resolver
@Query()               // GraphQL query
@Mutation()            // GraphQL mutation
@Subscription()        // GraphQL subscription
@UseGuards(JwtGuard)  // Auth guard
@Args()                // Extract arguments
@Parent()              // Parent object
@Context()             // GraphQL context
```

**Benefits:**
- Declarative code
- Separation of concerns
- Metadata-driven behavior

### 5. Strategy Pattern

JWT Strategy for authentication:

```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  async validate(payload: JwtPayload): Promise<JwtPayload> {
    // Validation logic
  }
}
```

**Benefits:**
- Easy to swap authentication strategies
- Isolated concern
- Testable in isolation

### 6. Observer Pattern (Pub/Sub)

For real-time subscriptions:

```typescript
// Publishing
await this.pubSub.publish('BOOK_ADDED_EVENT', { bookAdded: book });

// Subscribing
@Subscription(() => BookDto)
bookAdded(): AsyncIterator {
  return this.pubSub.asyncIterator('BOOK_ADDED_EVENT');
}
```

**Benefits:**
- Decoupled event producers and consumers
- Easy to add multiple subscribers
- Real-time capability

## SOLID Principles Implementation

### Single Responsibility Principle (SRP)

Each class has one reason to change:

```
BookService     → Book business logic
AuthorService   → Author business logic
BookRepository  → Book data access
AuthorRepository → Author data access
BookResolver    → Book GraphQL operations
AuthorResolver  → Author GraphQL operations
```

### Open/Closed Principle (OCP)

Open for extension, closed for modification:

```typescript
// Can add new services without modifying existing ones
export class LibraryModule {
  providers: [
    BookService,
    AuthorService,  // New service added
    BookService,    // Existing unchanged
  ]
}
```

### Liskov Substitution Principle (LSP)

Subtypes can be substituted:

```typescript
// Any Repository can be swapped
abstract class BaseRepository<T> {
  abstract findAll(): Promise<T[]>;
  abstract findById(id: string): Promise<T>;
}

class BookRepository extends BaseRepository<Book> {
  async findAll(): Promise<Book[]> { /* ... */ }
}
```

### Interface Segregation Principle (ISP)

Clients depend on specific interfaces:

```typescript
interface IRepository<T> {
  findAll(): Promise<T[]>;
  findById(id: string): Promise<T>;
}

// Service only depends on needed interface
constructor(private repository: IRepository<Book>) {}
```

### Dependency Inversion Principle (DIP)

Depend on abstractions, not concrete implementations:

```typescript
// Good: Depends on interface/abstract
constructor(private repository: BookRepository) {}

// Bad: Direct dependency on concrete implementation
private repository = new BookRepository();
```

## Error Handling

### Exception Strategy

```typescript
// NestJS built-in exceptions
throw new NotFoundException('Resource not found');
throw new BadRequestException('Invalid input');
throw new UnauthorizedException('Not authenticated');
throw new ForbiddenException('Not authorized');
```

### Service Error Handling

```typescript
async getBook(id: string): Promise<Book> {
  const book = await this.repository.findById(id);
  if (!book) {
    throw new NotFoundException(`Book ${id} not found`);
  }
  return book;
}
```

### Resolver Error Handling

Resolvers automatically catch and format service exceptions.

## Database Design

### Relationships

**One-to-Many:**
```typescript
// Author has many Books
@OneToMany(() => Book, book => book.author)
books: Book[];

// Book belongs to one Author
@ManyToOne(() => Author)
author: Author;
```

**Many-to-Many (if needed):**
```typescript
@ManyToMany(() => Category)
@JoinTable()
categories: Category[];
```

### Indexes and Performance

```typescript
@Entity()
export class Book {
  @Index()
  @Column()
  isbn: string;

  @Index()
  @Column()
  title: string;
}
```

## Testing Strategy

### Unit Testing Services

```typescript
describe('BookService', () => {
  let service: BookService;
  let mockRepository: jest.Mocked<BookRepository>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      create: jest.fn(),
    };
    service = new BookService(mockRepository);
  });

  it('should create a book', async () => {
    const input = { title: 'Test Book' };
    await service.createBook(input);
    expect(mockRepository.create).toHaveBeenCalledWith(input);
  });
});
```

### Integration Testing

```typescript
describe('BookResolver (Integration)', () => {
  let module: TestingModule;
  let resolver: BookResolver;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [LibraryModule],
    }).compile();

    resolver = module.get<BookResolver>(BookResolver);
  });

  it('should return all books', async () => {
    const books = await resolver.books();
    expect(books).toBeDefined();
  });
});
```

## Module Organization

### Feature Modules

Each feature is a self-contained module:

```typescript
@Module({
  imports: [TypeOrmModule.forFeature([Book])],
  providers: [BookService, BookRepository, BookResolver],
  exports: [BookService],
})
export class LibraryModule {}
```

### Module Dependencies

```
AppModule
├── ConfigModule (global)
├── TypeOrmModule
├── GraphQLModule
├── AuthModule
│   ├── JwtStrategy
│   ├── JwtGuard
│   └── AuthService
└── LibraryModule
    ├── BookService
    ├── BookRepository
    └── BookResolver
```

## Future Enhancements

### Caching Strategy

```typescript
import { CacheModule } from '@nestjs/cache-manager';

@Module({
  imports: [CacheModule.register()],
})
```

### Event Sourcing

Could be added for audit trail:

```typescript
class BookCreatedEvent {
  constructor(public bookId: string, public data: any) {}
}
```

### API Versioning

```typescript
// /v1/graphql
// /v2/graphql
```

### Pagination

```typescript
query {
  booksWithPagination(skip: 0, take: 10) {
    items { id, title }
    total
    hasMore
  }
}
```

---

**This architecture ensures the application is:**
- ✅ Maintainable
- ✅ Testable
- ✅ Scalable
- ✅ Flexible
- ✅ SOLID-compliant
