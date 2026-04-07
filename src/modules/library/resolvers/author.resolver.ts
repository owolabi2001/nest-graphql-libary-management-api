import { UseGuards } from '@nestjs/common';
import { Resolver, Query, Mutation, Args, ID, Parent, ResolveField } from '@nestjs/graphql';
import { JwtGuard } from '../../auth/guards/jwt.guard';
import { AuthorService } from '../services/author.service';
import { BookService } from '../services/book.service';
import { AuthorDto } from '../dto/author.dto';
import { BookDto } from '../dto/book.dto';
import { CreateAuthorInput, UpdateAuthorInput } from '../dto/inputs/author.input';
import { Author } from '../entities/author.entity';

@Resolver(() => AuthorDto)
@UseGuards(JwtGuard)
export class AuthorResolver {
  constructor(
    private authorService: AuthorService,
    private bookService: BookService,
  ) {}

  @Query(() => [AuthorDto])
  async authors(): Promise<AuthorDto[]> {
    return this.authorService.getAllAuthors();
  }

  @Query(() => AuthorDto)
  async author(@Args('id', { type: () => ID }) id: string): Promise<AuthorDto> {
    return this.authorService.getAuthorById(id);
  }

  @Mutation(() => AuthorDto)
  async createAuthor(@Args('createAuthorInput') createAuthorInput: CreateAuthorInput): Promise<AuthorDto> {
    return this.authorService.createAuthor(createAuthorInput);
  }

  @Mutation(() => AuthorDto)
  async updateAuthor(
    @Args('id', { type: () => ID }) id: string,
    @Args('updateAuthorInput') updateAuthorInput: UpdateAuthorInput,
  ): Promise<AuthorDto> {
    return this.authorService.updateAuthor(id, updateAuthorInput);
  }

  @Mutation(() => Boolean)
  async deleteAuthor(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.authorService.deleteAuthor(id);
  }

  @ResolveField(() => [BookDto])
  async books(@Parent() author: Author): Promise<BookDto[]> {
    return this.bookService.getBooksByAuthor(author.id);
  }
}
