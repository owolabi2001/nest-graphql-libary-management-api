import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class BookCategoryDto {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field({ nullable: true })
  description: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
