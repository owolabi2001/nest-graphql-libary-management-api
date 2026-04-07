import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { UserRepository } from '../repositories/user.repository';
import { SignupInput, LoginInput } from '../dto/auth.input';
import { User } from '../../library/entities/user.entity';

// Mock argon2
jest.mock('argon2', () => ({
  hash: jest.fn().mockResolvedValue('hashed_password'),
  verify: jest.fn(),
}));

import * as argon2 from 'argon2';

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: jest.Mocked<UserRepository>;
  let jwtService: jest.Mocked<JwtService>;
  let configService: jest.Mocked<ConfigService>;

  const mockDates = { createdAt: new Date('2020-01-01'), updatedAt: new Date('2020-01-01') };
  const mockUser = {
    id: '1',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    password: 'hashed_password',
    isActive: true,
    borrowedBooks: [],
    ...mockDates,
  } as User;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UserRepository,
          useValue: {
            findByEmail: jest.fn(),
            create: jest.fn(),
            findById: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('test_token'),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('7d'),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepository = module.get(UserRepository) as jest.Mocked<UserRepository>;
    jwtService = module.get(JwtService) as jest.Mocked<JwtService>;
    configService = module.get(ConfigService) as jest.Mocked<ConfigService>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('signup', () => {
    it('should successfully create a new user', async () => {
      const signupInput: SignupInput = {
        email: 'newuser@example.com',
        firstName: 'Jane',
        lastName: 'Doe',
        password: 'password123',
      };

      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.create.mockResolvedValue({ ...mockUser, id: '2' } as any);

      const result = await service.signup(signupInput);

      expect(result).toBeDefined();
      expect(result.accessToken).toBe('test_token');
      expect(userRepository.create).toHaveBeenCalled();
      expect(argon2.hash).toHaveBeenCalledWith(signupInput.password);
    });

    it('should throw BadRequestException when email already exists', async () => {
      const signupInput: SignupInput = {
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        password: 'password123',
      };

      userRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(service.signup(signupInput)).rejects.toThrow(BadRequestException);
    });
  });

  describe('login', () => {
    it('should successfully login and return tokens', async () => {
      const loginInput: LoginInput = {
        email: 'test@example.com',
        password: 'password123',
      };

      userRepository.findByEmail.mockResolvedValue(mockUser);
      (argon2.verify as jest.Mock).mockResolvedValue(true);

      const result = await service.login(loginInput);

      expect(result).toBeDefined();
      expect(result.accessToken).toBe('test_token');
      expect(result.user).toMatchObject({
        id: mockUser.id,
        email: mockUser.email,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        isActive: mockUser.isActive,
      });
      expect(result.user.fullName).toBe('John Doe');
    });

    it('should throw UnauthorizedException when user not found', async () => {
      const loginInput: LoginInput = {
        email: 'nonexistent@example.com',
        password: 'password123',
      };

      userRepository.findByEmail.mockResolvedValue(null);

      await expect(service.login(loginInput)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when password is invalid', async () => {
      const loginInput: LoginInput = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      userRepository.findByEmail.mockResolvedValue(mockUser);
      (argon2.verify as jest.Mock).mockResolvedValue(false);

      await expect(service.login(loginInput)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when user is inactive', async () => {
      const loginInput: LoginInput = {
        email: 'test@example.com',
        password: 'password123',
      };

      const inactiveUser = { ...mockUser, isActive: false };
      userRepository.findByEmail.mockResolvedValue(inactiveUser);
      (argon2.verify as jest.Mock).mockResolvedValue(true);

      await expect(service.login(loginInput)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('validateUser', () => {
    it('should return user when valid', async () => {
      userRepository.findById.mockResolvedValue(mockUser);

      const result = await service.validateUser('1');

      expect(result).toMatchObject({
        id: mockUser.id,
        email: mockUser.email,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        isActive: mockUser.isActive,
      });
      expect(result.fullName).toBe('John Doe');
    });

    it('should throw UnauthorizedException when user not found', async () => {
      userRepository.findById.mockResolvedValue(null);

      await expect(service.validateUser('999')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when user is inactive', async () => {
      const inactiveUser = { ...mockUser, isActive: false };
      userRepository.findById.mockResolvedValue(inactiveUser);

      await expect(service.validateUser('1')).rejects.toThrow(UnauthorizedException);
    });
  });
});
