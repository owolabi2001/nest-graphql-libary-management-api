import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from '../entities/book.entity';

@Injectable()
export class BookRepository {
  constructor(
    @InjectRepository(Book)
    private repository: Repository<Book>,
  ) {}

  async findAll(): Promise<Book[]> {
    return this.repository.find({
      relations: ['author', 'category'],
    });
  }

  async findById(id: string): Promise<Book | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['author', 'category'],
    });
  }

  async findByIsbn(isbn: string): Promise<Book | null> {
    return this.repository.findOne({
      where: { isbn },
      relations: ['author', 'category'],
    });
  }

  async create(bookData: Partial<Book>): Promise<Book> {
    const book = this.repository.create(bookData);
    return this.repository.save(book);
  }

  async update(id: string, bookData: Partial<Book>): Promise<Book> {
    await this.repository.update(id, bookData);
    const updated = await this.findById(id);
    if (!updated) {
      throw new Error(`Book with id ${id} not found after update`);
    }
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async findByAuthorId(authorId: string): Promise<Book[]> {
    return this.repository.find({
      where: { authorId },
      relations: ['author', 'category'],
    });
  }

  async findByCategoryId(categoryId: string): Promise<Book[]> {
    return this.repository.find({
      where: { categoryId },
      relations: ['author', 'category'],
    });
  }
}
