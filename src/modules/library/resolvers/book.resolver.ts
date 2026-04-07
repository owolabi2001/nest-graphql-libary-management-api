import { Inject, UseGuards } from '@nestjs/common';
import { Resolver, Query, Mutation, Subscription, Args, ID } from '@nestjs/graphql';
import { JwtGuard } from '../../auth/guards/jwt.guard';
import { PubSub } from 'graphql-subscriptions';
import { BookService } from '../services/book.service';
import { BookDto } from '../dto/book.dto';
import { CreateBookInput, UpdateBookInput } from '../dto/inputs/book.input';

const BOOK_ADDED_EVENT = 'bookAdded';

@Resolver(() => BookDto)
@UseGuards(JwtGuard)
export class BookResolver {
  constructor(
    private bookService: BookService,
    @Inject('PUB_SUB') private pubSub: PubSub,
  ) {}

  @Query(() => [BookDto])
  async books(): Promise<BookDto[]> {
    return this.bookService.getAllBooks();
  }

  @Query(() => BookDto)
  async book(@Args('id', { type: () => ID }) id: string): Promise<BookDto> {
    return this.bookService.getBookById(id);
  }

  @Mutation(() => BookDto)
  async createBook(@Args('createBookInput') createBookInput: CreateBookInput): Promise<BookDto> {
    const book = await this.bookService.createBook(createBookInput);
    
    // Publish subscription event
    await this.pubSub.publish(BOOK_ADDED_EVENT, { bookAdded: book });

    return book;
  }

  @Mutation(() => BookDto)
  async updateBook(
    @Args('id', { type: () => ID }) id: string,
    @Args('updateBookInput') updateBookInput: UpdateBookInput,
  ): Promise<BookDto> {
    return this.bookService.updateBook(id, updateBookInput);
  }

  @Mutation(() => Boolean)
  async deleteBook(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.bookService.deleteBook(id);
  }

  @Subscription(() => BookDto)
  bookAdded(): AsyncIterator<{ bookAdded: BookDto }> {
    return this.pubSub.asyncIterator(BOOK_ADDED_EVENT);
  }
}
