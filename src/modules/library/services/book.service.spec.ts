import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { BookService } from './book.service';
import { BookRepository } from '../repositories/book.repository';
import { AuthorRepository } from '../repositories/author.repository';
import { BookCategoryRepository } from '../repositories/book-category.repository';
import { CreateBookInput } from '../dto/inputs/book.input';
import { Book } from '../entities/book.entity';
import { Author } from '../entities/author.entity';
import { BookCategory } from '../entities/book-category.entity';

describe('BookService', () => {
  let service: BookService;
  let bookRepository: jest.Mocked<BookRepository>;
  let authorRepository: jest.Mocked<AuthorRepository>;
  let categoryRepository: jest.Mocked<BookCategoryRepository>;

  const mockBook = {
    id: '1',
    title: 'Test Book',
    isbn: '123-456',
    totalCopies: 5,
    availableCopies: 5,
    author: { id: '1', firstName: 'John', lastName: 'Doe' } as Author,
    category: { id: '1', name: 'Fiction' } as BookCategory,
  } as Book;

  const mockAuthor = {
    id: '1',
    firstName: 'John',
    lastName: 'Doe',
  } as Author;

  const mockCategory = {
    id: '1',
    name: 'Fiction',
  } as BookCategory;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookService,
        {
          provide: BookRepository,
          useValue: {
            findAll: jest.fn(),
            findById: jest.fn(),
            findByIsbn: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            findByAuthorId: jest.fn(),
            findByCategoryId: jest.fn(),
          },
        },
        {
          provide: AuthorRepository,
          useValue: {
            findById: jest.fn(),
          },
        },
        {
          provide: BookCategoryRepository,
          useValue: {
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<BookService>(BookService);
    bookRepository = module.get(BookRepository) as jest.Mocked<BookRepository>;
    authorRepository = module.get(AuthorRepository) as jest.Mocked<AuthorRepository>;
    categoryRepository = module.get(BookCategoryRepository) as jest.Mocked<BookCategoryRepository>;
  });

  describe('getAllBooks', () => {
    it('should return an array of books', async () => {
      const books = [mockBook];
      bookRepository.findAll.mockResolvedValue(books);

      const result = await service.getAllBooks();

      expect(result).toEqual(books);
      expect(bookRepository.findAll).toHaveBeenCalled();
    });

    it('should return empty array when no books exist', async () => {
      bookRepository.findAll.mockResolvedValue([]);

      const result = await service.getAllBooks();

      expect(result).toEqual([]);
    });
  });

  describe('getBookById', () => {
    it('should return a book by id', async () => {
      bookRepository.findById.mockResolvedValue(mockBook);

      const result = await service.getBookById('1');

      expect(result).toEqual(mockBook);
      expect(bookRepository.findById).toHaveBeenCalledWith('1');
    });

    it('should throw NotFoundException when book does not exist', async () => {
      bookRepository.findById.mockResolvedValue(null);

      await expect(service.getBookById('999')).rejects.toThrow(NotFoundException);
    });
  });

  describe('createBook', () => {
    it('should create a new book', async () => {
      const createInput: CreateBookInput = {
        title: 'New Book',
        isbn: '789-012',
        totalCopies: 3,
        authorId: '1',
        categoryId: '1',
      };

      authorRepository.findById.mockResolvedValue(mockAuthor);
      categoryRepository.findById.mockResolvedValue(mockCategory);
      bookRepository.findByIsbn.mockResolvedValue(null);
      bookRepository.create.mockResolvedValue(mockBook);

      const result = await service.createBook(createInput);

      expect(result).toEqual(mockBook);
      expect(bookRepository.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException when author does not exist', async () => {
      const createInput: CreateBookInput = {
        title: 'New Book',
        isbn: '789-012',
        totalCopies: 3,
        authorId: '999',
        categoryId: '1',
      };

      authorRepository.findById.mockResolvedValue(null);

      await expect(service.createBook(createInput)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when category does not exist', async () => {
      const createInput: CreateBookInput = {
        title: 'New Book',
        isbn: '789-012',
        totalCopies: 3,
        authorId: '1',
        categoryId: '999',
      };

      authorRepository.findById.mockResolvedValue(mockAuthor);
      categoryRepository.findById.mockResolvedValue(null);

      await expect(service.createBook(createInput)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when ISBN already exists', async () => {
      const createInput: CreateBookInput = {
        title: 'New Book',
        isbn: '123-456',
        totalCopies: 3,
        authorId: '1',
        categoryId: '1',
      };

      authorRepository.findById.mockResolvedValue(mockAuthor);
      categoryRepository.findById.mockResolvedValue(mockCategory);
      bookRepository.findByIsbn.mockResolvedValue(mockBook);

      await expect(service.createBook(createInput)).rejects.toThrow(BadRequestException);
    });
  });

  describe('deleteBook', () => {
    it('should delete a book', async () => {
      bookRepository.findById.mockResolvedValue(mockBook);
      bookRepository.delete.mockResolvedValue(true);

      const result = await service.deleteBook('1');

      expect(result).toBe(true);
      expect(bookRepository.delete).toHaveBeenCalledWith('1');
    });

    it('should throw NotFoundException when book does not exist', async () => {
      bookRepository.findById.mockResolvedValue(null);

      await expect(service.deleteBook('999')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getBooksByAuthor', () => {
    it('should return books by author', async () => {
      const books = [mockBook];
      authorRepository.findById.mockResolvedValue(mockAuthor);
      bookRepository.findByAuthorId.mockResolvedValue(books);

      const result = await service.getBooksByAuthor('1');

      expect(result).toEqual(books);
      expect(bookRepository.findByAuthorId).toHaveBeenCalledWith('1');
    });

    it('should throw NotFoundException when author does not exist', async () => {
      authorRepository.findById.mockResolvedValue(null);

      await expect(service.getBooksByAuthor('999')).rejects.toThrow(NotFoundException);
    });
  });
});
