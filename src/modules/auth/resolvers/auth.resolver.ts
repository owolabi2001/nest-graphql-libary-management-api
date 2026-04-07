import { UseGuards } from '@nestjs/common';
import { Resolver, Mutation, Args, Query, Context } from '@nestjs/graphql';
import { AuthService } from '../services/auth.service';
import { AuthPayload } from '../dto/auth.output';
import { SignupInput, LoginInput } from '../dto/auth.input';
import { UserDto } from '../../library/dto/user.dto';
import { JwtPayload } from '../strategies/jwt.strategy';
import { Public } from '../decorators/public.decorator';
import { JwtGuard } from '../guards/jwt.guard';

@Resolver()
@UseGuards(JwtGuard)
export class AuthResolver {
  constructor(private authService: AuthService) {}

  @Public()
  @Mutation(() => AuthPayload)
  async signup(@Args('signupInput') signupInput: SignupInput): Promise<AuthPayload> {
    return this.authService.signup(signupInput);
  }

  @Public()
  @Mutation(() => AuthPayload)
  async login(@Args('loginInput') loginInput: LoginInput): Promise<AuthPayload> {
    return this.authService.login(loginInput);
  }

  @Query(() => UserDto)
  async me(@Context() context: any): Promise<UserDto> {
    const user = context.req.user as JwtPayload;
    return this.authService.validateUser(user.sub);
  }
}
