import { InputType, Field, Int } from '@nestjs/graphql';
import { IsString, IsUUID, IsInt, Min } from 'class-validator';

@InputType()
export class CreateBookInput {
  @Field()
  @IsString()
  title: string;

  @Field({ nullable: true })
  description?: string;

  @Field()
  @IsString()
  isbn: string;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  totalCopies: number;

  @Field(() => Int, { nullable: true })
  publicationYear?: number;

  @Field({ nullable: true })
  publisher?: string;

  @Field()
  @IsUUID()
  authorId: string;

  @Field()
  @IsUUID()
  categoryId: string;
}

@InputType()
export class UpdateBookInput {
  @Field({ nullable: true })
  title?: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  isbn?: string;

  @Field(() => Int, { nullable: true })
  totalCopies?: number;

  @Field(() => Int, { nullable: true })
  publicationYear?: number;

  @Field({ nullable: true })
  publisher?: string;

  @Field({ nullable: true })
  authorId?: string;

  @Field({ nullable: true })
  categoryId?: string;
}
