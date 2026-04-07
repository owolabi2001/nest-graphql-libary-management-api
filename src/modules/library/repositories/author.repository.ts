import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Author } from '../entities/author.entity';

@Injectable()
export class AuthorRepository {
  constructor(
    @InjectRepository(Author)
    private repository: Repository<Author>,
  ) {}

  async findAll(): Promise<Author[]> {
    return this.repository.find();
  }

  async findById(id: string): Promise<Author | null> {
    return this.repository.findOne({
      where: { id },
    });
  }

  async create(authorData: Partial<Author>): Promise<Author> {
    const author = this.repository.create(authorData);
    return this.repository.save(author);
  }

  async update(id: string, authorData: Partial<Author>): Promise<Author> {
    await this.repository.update(id, authorData);
    const updated = await this.findById(id);
    if (!updated) {
      throw new Error(`Author with id ${id} not found after update`);
    }
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async findByName(firstName: string, lastName: string): Promise<Author | null> {
    return this.repository.findOne({
      where: { firstName, lastName },
    });
  }
}
