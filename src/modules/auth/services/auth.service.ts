import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtSignOptions } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { User } from '../../library/entities/user.entity';
import { UserDto } from '../../library/dto/user.dto';
import { UserRepository } from '../repositories/user.repository';
import { SignupInput, LoginInput } from '../dto/auth.input';
import { AuthPayload } from '../dto/auth.output';

@Injectable()
export class AuthService {
  constructor(
    private userRepository: UserRepository,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async signup(signupInput: SignupInput): Promise<AuthPayload> {
    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(signupInput.email);
    if (existingUser) {
      throw new BadRequestException('Email already registered');
    }

    // Hash password
    const hashedPassword = await argon2.hash(signupInput.password);

    // Create new user
    const user = await this.userRepository.create({
      email: signupInput.email,
      firstName: signupInput.firstName,
      lastName: signupInput.lastName,
      password: hashedPassword,
      isActive: true,
    });

    // Generate tokens
    return this.generateTokens(user);
  }

  async login(loginInput: LoginInput): Promise<AuthPayload> {
    // Find user by email
    const user = await this.userRepository.findByEmail(loginInput.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await argon2.verify(user.password, loginInput.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new UnauthorizedException('User account is inactive');
    }

    // Generate tokens
    return this.generateTokens(user);
  }

  private async generateTokens(user: User): Promise<AuthPayload> {
    const payload = {
      sub: user.id,
      email: user.email,
    };

    const expiresIn = this.configService.get<string>('JWT_EXPIRATION', '7d') as JwtSignOptions['expiresIn'];
    const accessToken = this.jwtService.sign(payload, { expiresIn });

    // For this implementation, refresh token is the same as access token
    // In production, you might want to use different expiration times
    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: '30d' as JwtSignOptions['expiresIn'],
    });

    return {
      accessToken,
      refreshToken,
      user: this.toUserDto(user),
    };
  }

  async validateUser(userId: string): Promise<UserDto> {
    const user = await this.userRepository.findById(userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }
    return this.toUserDto(user);
  }

  private toUserDto(user: User): UserDto {
    const dto = new UserDto();
    dto.id = user.id;
    dto.email = user.email;
    dto.firstName = user.firstName;
    dto.lastName = user.lastName;
    dto.isActive = user.isActive;
    dto.createdAt = user.createdAt;
    dto.updatedAt = user.updatedAt;
    return dto;
  }
}
