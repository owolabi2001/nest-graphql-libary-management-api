import { ObjectType, Field } from '@nestjs/graphql';
import { UserDto } from '../../library/dto/user.dto';

@ObjectType()
export class AuthPayload {
  @Field()
  accessToken: string;

  @Field()
  refreshToken: string;

  @Field(() => UserDto)
  user: UserDto;
}
