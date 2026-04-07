# Contributing Guide

Thank you for considering contributing to the Library Management GraphQL API! This document provides guidelines and instructions for contributing.

## 🎯 Code of Conduct

- Be respectful and inclusive
- Focus on the code, not the person
- Help others learn and grow
- Follow SOLID principles and established patterns

## 🏗️ Architecture Principles

Before contributing, familiarize yourself with:

1. **Layered Architecture**: Resolvers → Services → Repositories → Entities
2. **Single Responsibility**: Each class has one reason to change
3. **Dependency Injection**: All dependencies injected through constructor
4. **Type Safety**: Always use TypeScript proper typing and DTOs
5. **Error Handling**: Use NestJS built-in exceptions

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed explanations.

## 📝 Coding Standards

### TypeScript

```typescript
// ✅ Good: Proper typing and clear naming
@Injectable()
export class BookService {
  constructor(private bookRepository: BookRepository) {}

  async getBookById(id: string): Promise<Book> {
    const book = await this.bookRepository.findById(id);
    if (!book) {
      throw new NotFoundException(`Book ${id} not found`);
    }
    return book;
  }
}

// ❌ Bad: Loose typing and vague naming
export class Service {
  repository: any;

  async get(x) {
    const result = this.repository.find(x);
    return result || null;
  }
}
```

### NestJS Patterns

```typescript
// Services
@Injectable()
export class MyService {
  constructor(
    private repository: MyRepository,
    private config: ConfigService,
  ) {}
  
  // Business logic only
  async performAction(input: InputDto): Promise<OutputDto> {
    // Validation
    // Processing
    // Return response
  }
}

// Repositories
@Injectable()
export class MyRepository {
  constructor(
    @InjectRepository(MyEntity)
    private repository: Repository<MyEntity>,
  ) {}
  
  // Data access only
  async findById(id: string): Promise<MyEntity> {
    return this.repository.findOne({ where: { id } });
  }
}

// Resolvers
@Resolver(() => MyDto)
export class MyResolver {
  constructor(private myService: MyService) {}
  
  @Query(() => [MyDto])
  async items(): Promise<MyDto[]> {
    return this.myService.getAllItems();
  }

  @Mutation(() => MyDto)
  @UseGuards(JwtGuard)
  async createItem(@Args('input') input: CreateItemInput): Promise<MyDto> {
    return this.myService.createItem(input);
  }
}
```

### GraphQL

```typescript
// Always use ObjectType for responses
@ObjectType()
export class BookDto {
  @Field(() => ID)
  id: string;

  @Field()
  title: string;

  @Field({ nullable: true })
  description?: string;
}

// Always use InputType for inputs
@InputType()
export class CreateBookInput {
  @Field()
  @IsString()
  @MinLength(1)
  title: string;
}
```

## 🧪 Testing Requirements

- Unit test all services
- Mock repositories for service tests
- Test error cases
- Aim for 80%+ coverage

```typescript
describe('BookService', () => {
  let service: BookService;
  let mockRepository: jest.Mocked<BookRepository>;

  beforeEach(async () => {
    mockRepository = {
      findById: jest.fn(),
      create: jest.fn(),
    };
    service = new BookService(mockRepository);
  });

  it('should create a book', async () => {
    const input = { title: 'Test' };
    mockRepository.create.mockResolvedValue({ id: '1', ...input });

    const result = await service.createBook(input);

    expect(result.id).toBe('1');
    expect(mockRepository.create).toHaveBeenCalledWith(input);
  });
});
```

## 📋 Before Submitting a Pull Request

1. **Create an Issue** first to discuss major changes
2. **Fork the repository** and create a feature branch
3. **Follow the coding standards** above
4. **Test your changes**: `pnpm test`
5. **Format code**: `pnpm format`
6. **Lint code**: `pnpm lint`
7. **Update documentation** if needed
8. **Write a clear commit message**

## 🚀 Feature Development Process

### 1. Create Issue
Describe what you want to build and why.

### 2. Create Feature Branch
```bash
git checkout -b feature/my-feature
```

### 3. Implement Feature

#### Module Setup
```
src/modules/myfeature/
├── myfeature.module.ts
├── dto/
│   ├── my-object.dto.ts
│   └── inputs/
│       └── my-object.input.ts
├── entities/
│   └── my-object.entity.ts
├── repositories/
│   └── my-object.repository.ts
├── resolvers/
│   └── my-object.resolver.ts
├── services/
│   ├── my-object.service.ts
│   └── my-object.service.spec.ts
```

#### Code Example
```typescript
// 1. Create Entity
@Entity()
export class MyObject {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  // ... fields
}

// 2. Create DTO
@ObjectType()
export class MyObjectDto {
  @Field(() => ID)
  id: string;
  // ... fields
}

// 3. Create Input
@InputType()
export class CreateMyObjectInput {
  @Field()
  @IsString()
  name: string;
}

// 4. Create Repository
@Injectable()
export class MyObjectRepository {
  async create(data: Partial<MyObject>): Promise<MyObject> {
    return this.repository.save(data);
  }
}

// 5. Create Service
@Injectable()
export class MyObjectService {
  async createMyObject(input: CreateMyObjectInput): Promise<MyObject> {
    return this.repository.create(input);
  }
}

// 6. Create Resolver
@Resolver(() => MyObjectDto)
export class MyObjectResolver {
  @Mutation(() => MyObjectDto)
  async createMyObject(@Args('input') input: CreateMyObjectInput) {
    return this.service.createMyObject(input);
  }
}

// 7. Register in Module
@Module({
  imports: [TypeOrmModule.forFeature([MyObject])],
  providers: [MyObjectRepository, MyObjectService, MyObjectResolver],
  exports: [MyObjectService],
})
export class MyFeatureModule {}

// 8. Import in AppModule
@Module({
  imports: [
    MyFeatureModule,
    // ... other imports
  ],
})
export class AppModule {}
```

### 4. Add Tests
```typescript
describe('MyObjectService', () => {
  // Test implementation
});
```

### 5. Update Documentation
- Update README.md if adding public API
- Update GRAPHQL_EXAMPLES.md with examples
- Update ARCHITECTURE.md if changing patterns

### 6. Commit and Push
```bash
git add .
git commit -m "feat: add my feature"
git push origin feature/my-feature
```

### 7. Submit Pull Request
Include:
- Description of changes
- Motivation and context
- Related issue number
- Testing checklist

## 🐛 Bug Reporting

Include:
1. Description of the bug
2. Steps to reproduce
3. Expected behavior
4. Actual behavior
5. Environment (Node version, OS, PostgreSQL version)
6. Error logs/screenshots

## 📚 Documentation Updates

When updating docs:
- Keep examples current and tested
- Explain the "why" not just the "what"
- Update table of contents
- Cross-reference related docs
- Fix any broken links

## 🔄 Review Process

Maintainers will:
1. Review code against standards
2. Test for functionality
3. Verify documentation updates
4. Request changes if needed
5. Merge when approved

## 📦 Release Process

Features are released in semantic versioning:
- **Patch** (1.0.1): Bug fixes
- **Minor** (1.1.0): New features
- **Major** (2.0.0): Breaking changes

## ❓ Questions?

- Check existing issues and discussions
- Review ARCHITECTURE.md
- Ask in pull request comments
- Open a discussion issue

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for helping make this project better! 🙏
