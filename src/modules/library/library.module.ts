import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PubSub } from 'graphql-subscriptions';

import { Book } from './entities/book.entity';
import { Author } from './entities/author.entity';
import { BookCategory } from './entities/book-category.entity';
import { User } from './entities/user.entity';
import { BookBorrow } from './entities/book-borrow.entity';

import { BookRepository } from './repositories/book.repository';
import { AuthorRepository } from './repositories/author.repository';
import { BookCategoryRepository } from './repositories/book-category.repository';

import { BookService } from './services/book.service';
import { AuthorService } from './services/author.service';
import { BookCategoryService } from './services/book-category.service';

import { BookResolver } from './resolvers/book.resolver';
import { AuthorResolver } from './resolvers/author.resolver';
import { BookCategoryResolver } from './resolvers/book-category.resolver';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Book, Author, BookCategory, User, BookBorrow]), AuthModule],
  providers: [
    BookRepository,
    AuthorRepository,
    BookCategoryRepository,
    BookService,
    AuthorService,
    BookCategoryService,
    BookResolver,
    AuthorResolver,
    BookCategoryResolver,
    {
      provide: 'PUB_SUB',
      useValue: new PubSub(),
    },
  ],
  exports: [BookService, AuthorService, BookCategoryService],
})
export class LibraryModule {}
