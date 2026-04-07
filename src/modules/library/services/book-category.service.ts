import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { BookCategory } from '../entities/book-category.entity';
import { BookCategoryRepository } from '../repositories/book-category.repository';
import { CreateBookCategoryInput, UpdateBookCategoryInput } from '../dto/inputs/book-category.input';

@Injectable()
export class BookCategoryService {
  constructor(private categoryRepository: BookCategoryRepository) {}

  async getAllCategories(): Promise<BookCategory[]> {
    return this.categoryRepository.findAll();
  }

  async getCategoryById(id: string): Promise<BookCategory> {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return category;
  }

  async createCategory(createCategoryInput: CreateBookCategoryInput): Promise<BookCategory> {
    const existing = await this.categoryRepository.findByName(createCategoryInput.name);
    if (existing) {
      throw new ConflictException(`Category with name '${createCategoryInput.name}' already exists`);
    }
    return this.categoryRepository.create(createCategoryInput);
  }

  async updateCategory(id: string, updateCategoryInput: UpdateBookCategoryInput): Promise<BookCategory> {
    await this.getCategoryById(id);

    if (updateCategoryInput.name) {
      const existing = await this.categoryRepository.findByName(updateCategoryInput.name);
      if (existing && existing.id !== id) {
        throw new ConflictException(`Category with name '${updateCategoryInput.name}' already exists`);
      }
    }

    return this.categoryRepository.update(id, updateCategoryInput);
  }

  async deleteCategory(id: string): Promise<boolean> {
    await this.getCategoryById(id);
    return this.categoryRepository.delete(id);
  }
}
