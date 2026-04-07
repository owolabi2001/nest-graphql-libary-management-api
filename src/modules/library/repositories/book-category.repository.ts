import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookCategory } from '../entities/book-category.entity';

@Injectable()
export class BookCategoryRepository {
  constructor(
    @InjectRepository(BookCategory)
    private repository: Repository<BookCategory>,
  ) {}

  async findAll(): Promise<BookCategory[]> {
    return this.repository.find();
  }

  async findById(id: string): Promise<BookCategory | null> {
    return this.repository.findOne({
      where: { id },
    });
  }

  async findByName(name: string): Promise<BookCategory | null> {
    return this.repository.findOne({
      where: { name },
    });
  }

  async create(categoryData: Partial<BookCategory>): Promise<BookCategory> {
    const category = this.repository.create(categoryData);
    return this.repository.save(category);
  }

  async update(id: string, categoryData: Partial<BookCategory>): Promise<BookCategory> {
    await this.repository.update(id, categoryData);
    const updated = await this.findById(id);
    if (!updated) {
      throw new Error(`BookCategory with id ${id} not found after update`);
    }
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
