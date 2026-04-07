import { ObjectType, Field, ID, Int } from '@nestjs/graphql';
import { AuthorDto } from './author.dto';
import { BookCategoryDto } from './book-category.dto';

@ObjectType()
export class BookDto {
  @Field(() => ID)
  id: string;

  @Field()
  title: string;

  @Field({ nullable: true })
  description: string;

  @Field()
  isbn: string;

  @Field(() => Int)
  totalCopies: number;

  @Field(() => Int)
  availableCopies: number;

  @Field(() => Int, { nullable: true })
  publicationYear: number;

  @Field({ nullable: true })
  publisher: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;

  @Field(() => AuthorDto)
  author: AuthorDto;

  @Field(() => BookCategoryDto)
  category: BookCategoryDto;
}
