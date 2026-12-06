import {
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { eq } from 'drizzle-orm';

import { DB } from '../database/database.provider';
import type { Database } from '../database/database.provider';

import { users } from '../db/schema';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(DB) private readonly db: Database,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    console.log('[AUTH] Intentando registrar usuario:', dto.correo);

    const [exists] = await this.db
      .select()
      .from(users)
      .where(eq(users.correo, dto.correo))
      .limit(1);

    if (exists) {
      console.warn('[AUTH] Correo ya registrado:', dto.correo);
      throw new ConflictException('El correo ya se encuentra registrado');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    await this.db.insert(users).values({
      nombre: dto.nombre,
      correo: dto.correo,
      passwordHash,
      direccion: dto.direccion ?? null,
    });

    const [created] = await this.db
      .select({
        id: users.id,
        nombre: users.nombre,
        correo: users.correo,
        direccion: users.direccion,
      })
      .from(users)
      .where(eq(users.correo, dto.correo))
      .limit(1);

    if (!created) {
      console.error('[AUTH] Error: usuario registrado pero no encontrado');
      throw new InternalServerErrorException('Error al registrar usuario');
    }

    console.log('[AUTH] Usuario registrado con ID:', created.id);

    return {
      message: 'Usuario registrado correctamente',
      user: created,
    };
  }

  async login(dto: LoginDto) {
    console.log('[AUTH] Intentando login:', dto.correo);

    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.correo, dto.correo))
      .limit(1);

    if (!user) {
      console.warn('[AUTH] Usuario no encontrado:', dto.correo);
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const passwordOk = await bcrypt.compare(dto.password, user.passwordHash);

    if (!passwordOk) {
      console.warn('[AUTH] Password incorrecto para:', dto.correo);
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const payload = {
      sub: user.id,
      correo: user.correo,
      nombre: user.nombre,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    console.log('[AUTH] Login correcto para ID:', user.id);

    return {
      message: 'Login correcto',
      access_token: accessToken,
      user: {
        id: user.id,
        nombre: user.nombre,
        correo: user.correo,
        direccion: user.direccion,
      },
    };
  }

  async logout(userId: number) {
    console.log('[AUTH] Logout solicitado por usuario ID:', userId);

    return {
      message:
        'Sesión cerrada correctamente. El cliente debe eliminar el token.',
    };
  }
}
