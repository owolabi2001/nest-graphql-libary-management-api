import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Book } from '../entities/book.entity';
import { BookRepository } from '../repositories/book.repository';
import { AuthorRepository } from '../repositories/author.repository';
import { BookCategoryRepository } from '../repositories/book-category.repository';
import { CreateBookInput, UpdateBookInput } from '../dto/inputs/book.input';

@Injectable()
export class BookService {
  constructor(
    private bookRepository: BookRepository,
    private authorRepository: AuthorRepository,
    private categoryRepository: BookCategoryRepository,
  ) {}

  async getAllBooks(): Promise<Book[]> {
    return this.bookRepository.findAll();
  }

  async getBookById(id: string): Promise<Book> {
    const book = await this.bookRepository.findById(id);
    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }
    return book;
  }

  async createBook(createBookInput: CreateBookInput): Promise<Book> {
    // Verify author exists
    const author = await this.authorRepository.findById(createBookInput.authorId);
    if (!author) {
      throw new NotFoundException(`Author with ID ${createBookInput.authorId} not found`);
    }

    // Verify category exists
    const category = await this.categoryRepository.findById(createBookInput.categoryId);
    if (!category) {
      throw new NotFoundException(`Category with ID ${createBookInput.categoryId} not found`);
    }

    // Check if ISBN already exists
    const existingBook = await this.bookRepository.findByIsbn(createBookInput.isbn);
    if (existingBook) {
      throw new BadRequestException(`Book with ISBN ${createBookInput.isbn} already exists`);
    }

    const book = await this.bookRepository.create({
      ...createBookInput,
      availableCopies: createBookInput.totalCopies,
      author,
      category,
    });

    return book;
  }

  async updateBook(id: string, updateBookInput: UpdateBookInput): Promise<Book> {
    const book = await this.getBookById(id);

    // Verify author if being updated
    if (updateBookInput.authorId && updateBookInput.authorId !== book.authorId) {
      const author = await this.authorRepository.findById(updateBookInput.authorId);
      if (!author) {
        throw new NotFoundException(`Author with ID ${updateBookInput.authorId} not found`);
      }
    }

    // Verify category if being updated
    if (updateBookInput.categoryId && updateBookInput.categoryId !== book.categoryId) {
      const category = await this.categoryRepository.findById(updateBookInput.categoryId);
      if (!category) {
        throw new NotFoundException(`Category with ID ${updateBookInput.categoryId} not found`);
      }
    }

    // Check ISBN uniqueness if being updated
    if (updateBookInput.isbn && updateBookInput.isbn !== book.isbn) {
      const existingBook = await this.bookRepository.findByIsbn(updateBookInput.isbn);
      if (existingBook) {
        throw new BadRequestException(`Book with ISBN ${updateBookInput.isbn} already exists`);
      }
    }

    return this.bookRepository.update(id, updateBookInput);
  }

  async deleteBook(id: string): Promise<boolean> {
    await this.getBookById(id);
    return this.bookRepository.delete(id);
  }

  async getBooksByAuthor(authorId: string): Promise<Book[]> {
    const author = await this.authorRepository.findById(authorId);
    if (!author) {
      throw new NotFoundException(`Author with ID ${authorId} not found`);
    }
    return this.bookRepository.findByAuthorId(authorId);
  }

  async getBooksByCategory(categoryId: string): Promise<Book[]> {
    const category = await this.categoryRepository.findById(categoryId);
    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} not found`);
    }
    return this.bookRepository.findByCategoryId(categoryId);
  }
}
