import { UseGuards } from '@nestjs/common';
import { Resolver, Query, Mutation, Args, ID, Parent, ResolveField } from '@nestjs/graphql';
import { JwtGuard } from '../../auth/guards/jwt.guard';
import { BookCategoryService } from '../services/book-category.service';
import { BookService } from '../services/book.service';
import { BookCategoryDto } from '../dto/book-category.dto';
import { BookDto } from '../dto/book.dto';
import { CreateBookCategoryInput, UpdateBookCategoryInput } from '../dto/inputs/book-category.input';
import { BookCategory } from '../entities/book-category.entity';

@Resolver(() => BookCategoryDto)
@UseGuards(JwtGuard)
export class BookCategoryResolver {
  constructor(
    private categoryService: BookCategoryService,
    private bookService: BookService,
  ) {}

  @Query(() => [BookCategoryDto])
  async bookCategories(): Promise<BookCategoryDto[]> {
    return this.categoryService.getAllCategories();
  }

  @Query(() => BookCategoryDto)
  async bookCategory(@Args('id', { type: () => ID }) id: string): Promise<BookCategoryDto> {
    return this.categoryService.getCategoryById(id);
  }

  @Mutation(() => BookCategoryDto)
  async createBookCategory(
    @Args('createBookCategoryInput') createBookCategoryInput: CreateBookCategoryInput,
  ): Promise<BookCategoryDto> {
    return this.categoryService.createCategory(createBookCategoryInput);
  }

  @Mutation(() => BookCategoryDto)
  async updateBookCategory(
    @Args('id', { type: () => ID }) id: string,
    @Args('updateBookCategoryInput') updateBookCategoryInput: UpdateBookCategoryInput,
  ): Promise<BookCategoryDto> {
    return this.categoryService.updateCategory(id, updateBookCategoryInput);
  }

  @Mutation(() => Boolean)
  async deleteBookCategory(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.categoryService.deleteCategory(id);
  }

  @ResolveField(() => [BookDto])
  async books(@Parent() category: BookCategory): Promise<BookDto[]> {
    return this.bookService.getBooksByCategory(category.id);
  }
}
