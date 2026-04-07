import { ObjectType, Field, ID, Int } from '@nestjs/graphql';

@ObjectType()
export class AuthorDto {
  @Field(() => ID)
  id: string;

  @Field()
  firstName: string;

  @Field()
  lastName: string;

  @Field({ nullable: true })
  biography: string;

  @Field({ nullable: true })
  dateOfBirth: Date;

  @Field({ nullable: true })
  nationality: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;

  @Field()
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}
