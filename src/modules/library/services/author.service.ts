import { Injectable, NotFoundException } from '@nestjs/common';
import { Author } from '../entities/author.entity';
import { AuthorRepository } from '../repositories/author.repository';
import { CreateAuthorInput, UpdateAuthorInput } from '../dto/inputs/author.input';

@Injectable()
export class AuthorService {
  constructor(private authorRepository: AuthorRepository) {}

  async getAllAuthors(): Promise<Author[]> {
    return this.authorRepository.findAll();
  }

  async getAuthorById(id: string): Promise<Author> {
    const author = await this.authorRepository.findById(id);
    if (!author) {
      throw new NotFoundException(`Author with ID ${id} not found`);
    }
    return author;
  }

  async createAuthor(createAuthorInput: CreateAuthorInput): Promise<Author> {
    return this.authorRepository.create(createAuthorInput);
  }

  async updateAuthor(id: string, updateAuthorInput: UpdateAuthorInput): Promise<Author> {
    await this.getAuthorById(id);
    return this.authorRepository.update(id, updateAuthorInput);
  }

  async deleteAuthor(id: string): Promise<boolean> {
    await this.getAuthorById(id);
    return this.authorRepository.delete(id);
  }
}
