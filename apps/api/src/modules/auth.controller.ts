import { Body, Controller, Post, BadRequestException } from '@nestjs/common';
import { prisma } from '@leadwap/database';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { IsEmail, IsString, MinLength } from 'class-validator';

class SignupDto { @IsEmail() email!: string; @IsString() @MinLength(10) password!: string; @IsString() @MinLength(2) name!: string; @IsString() @MinLength(2) workspaceName!: string; }
class LoginDto { @IsEmail() email!: string; @IsString() password!: string; }

@Controller('auth')
export class AuthController {
  @Post('signup')
  async signup(@Body() body: SignupDto) {
    const salt = randomBytes(16).toString('hex');
    const passwordHash = `${salt}:${scryptSync(body.password, salt, 64).toString('hex')}`;
    try {
      const user = await prisma.user.create({
        data: {
          email: body.email.toLowerCase(), name: body.name, passwordHash,
          memberships: { create: { role: 'OWNER', workspace: { create: {
            name: body.workspaceName,
            subscription: { create: { trialEndsAt: new Date(Date.now() + 7 * 86400000) } },
            settings: { create: {} },
          } } } },
        },
        select: { id: true, email: true, name: true },
      });
      return { user, message: 'Account created. Email verification delivery needs SMTP_URL configuration.' };
    } catch { throw new BadRequestException('An account with this email may already exist.'); }
  }
  @Post('login')
  async login(@Body() body: LoginDto) {
    const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() }, include: { memberships: { select: { workspaceId: true, role: true, workspace: { select: { name: true } } } } } });
    if (!user) throw new BadRequestException('Email or password is incorrect.');
    const [salt, expectedHex] = user.passwordHash.split(':');
    const actual = scryptSync(body.password, salt, 64);
    if (!timingSafeEqual(actual, Buffer.from(expectedHex, 'hex'))) throw new BadRequestException('Email or password is incorrect.');
    return { user: { id: user.id, email: user.email, name: user.name, verified: !!user.verifiedAt }, workspaces: user.memberships };
  }
}
