import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

describe('AuthService & JwtAuthGuard', () => {
  const jwtService = new JwtService({
    secret: 'test-secret-key',
    signOptions: { expiresIn: '1h' },
  });

  const configService = {
    get: vi.fn((key: string, fallback?: string) =>
      key === 'JWT_SECRET' ? 'test-secret-key' : fallback,
    ),
  } as unknown as ConfigService;

  it('registers a user with bcrypt-hashed password (never plaintext)', async () => {
    const createMock = vi.fn().mockImplementation(({ data }) =>
      Promise.resolve({
        id: 1,
        name: data.name,
        email: data.email,
        role: data.role,
        createdAt: new Date(),
      }),
    );

    const prismaMock = {
      user: {
        findUnique: vi.fn().mockResolvedValue(null),
        create: createMock,
      },
    } as unknown as PrismaService;

    const authService = new AuthService(prismaMock, jwtService);
    const result = await authService.register({
      name: 'Kasir 01',
      email: 'Kasir01@RemenRamen.id',
      password: 'password123',
    });

    expect(result.user.email).toBe('kasir01@remenramen.id');
    const savedPassword = createMock.mock.calls[0][0].data.password as string;
    expect(savedPassword).not.toBe('password123');
    expect(savedPassword.startsWith('$2b$')).toBe(true);
    expect(await bcrypt.compare('password123', savedPassword)).toBe(true);
  });

  it('rejects duplicate email on register with ConflictException', async () => {
    const prismaMock = {
      user: {
        findUnique: vi.fn().mockResolvedValue({ id: 1 }),
      },
    } as unknown as PrismaService;

    const authService = new AuthService(prismaMock, jwtService);
    await expect(
      authService.register({
        name: 'Kasir 01',
        email: 'kasir01@remenramen.id',
        password: 'password123',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('returns accessToken on valid login and rejects invalid password', async () => {
    const hashedPassword = await bcrypt.hash('password123', 10);
    const prismaMock = {
      user: {
        findUnique: vi.fn().mockResolvedValue({
          id: 1,
          name: 'Kasir 01',
          email: 'kasir01@remenramen.id',
          password: hashedPassword,
          role: 'staff',
        }),
      },
    } as unknown as PrismaService;

    const authService = new AuthService(prismaMock, jwtService);
    const loginResult = await authService.login({
      email: 'kasir01@remenramen.id',
      password: 'password123',
    });

    expect(loginResult.accessToken).toBeTruthy();
    expect(loginResult.user.email).toBe('kasir01@remenramen.id');

    await expect(
      authService.login({
        email: 'kasir01@remenramen.id',
        password: 'salah-password',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('JwtAuthGuard rejects missing/invalid token with 401 and allows valid Bearer token', async () => {
    const guard = new JwtAuthGuard(jwtService, configService);

    const makeContext = (authorization?: string) => {
      const request: { headers: { authorization?: string }; user?: unknown } = {
        headers: authorization ? { authorization } : {},
      };
      return {
        request,
        ctx: {
          switchToHttp: () => ({
            getRequest: () => request,
          }),
        },
      };
    };

    const noToken = makeContext();
    await expect(guard.canActivate(noToken.ctx as never)).rejects.toThrow(
      UnauthorizedException,
    );

    const badToken = makeContext('Bearer invalid.jwt.token');
    await expect(guard.canActivate(badToken.ctx as never)).rejects.toThrow(
      UnauthorizedException,
    );

    const validToken = await jwtService.signAsync({
      sub: 1,
      email: 'kasir01@remenramen.id',
      name: 'Kasir 01',
      role: 'staff',
    });
    const goodCtx = makeContext(`Bearer ${validToken}`);
    await expect(guard.canActivate(goodCtx.ctx as never)).resolves.toBe(true);
    expect(goodCtx.request.user).toMatchObject({
      sub: 1,
      email: 'kasir01@remenramen.id',
    });
  });
});
