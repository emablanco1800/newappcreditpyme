import { Controller, Get, Req, Res, UseGuards, Body, Post, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guards';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { VerifyPinDto } from './dto/verify-pin.dto';
import type { Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

@Post('register')
async register(@Body() createUserDto: CreateUserDto) {
  try {
    const user = await this.authService.register(createUserDto);

    // 🔹 Enviar PIN al correo
    await this.authService.generateAndSendPin(user.email);

    // 🔹 No emitimos token todavía (solo tras verificación)
    return {
      message: 'Usuario registrado exitosamente. Se ha enviado un PIN a tu correo.',
      email: user.email,
    };
  } catch (error) {
   console.error('Register error:', error); // 🔹 Log detallado
  throw new InternalServerErrorException('Error al crear el usuario'); ; // 🔹 Puedes usar InternalServerErrorException si prefieres
  }
}


@Post('login')
async login(@Body() loginDto: LoginDto) {
  try {
    const user = await this.authService.validateUser(loginDto.email, loginDto.password);
    if (!user) throw new UnauthorizedException('Credenciales inválidas');

    if (user.password === 'oauth') {
      throw new UnauthorizedException('Este usuario usa inicio de sesión con Google');
    }

    await this.authService.generateAndSendPin(loginDto.email);
    return { message: 'Se envió un PIN a tu correo para verificar el acceso.' };
  } catch (error) {
    console.error('Login error:', error);
    throw new UnauthorizedException('Error al iniciar sesión');
  }
}

// En auth.controller.ts - modificar verifyPin
@Post('verify-pin')
async verifyPin(@Body() verifyPinDto: VerifyPinDto, @Res({ passthrough: true }) res: Response) {
  try {
    const user = await this.authService.verifyPin(verifyPinDto.email, verifyPinDto.pin);
    const token = await this.authService.generateJWT({ id: user.id, email: user.email });
    
    res.cookie('jwt', token.access_token, { 
      httpOnly: true, 
      secure: false, 
      sameSite: 'strict', 
      maxAge: 1000 * 60 * 60 * 24 
    });
    
    return { 
      message: 'Login successful', 
      user: {
        id: user.id,
        email: user.email,
        name: user.firstName
      }
    };
  } catch (error) {
    console.error('Verify PIN error:', error);
    throw new UnauthorizedException('PIN inválido o error al verificar');
  }
}


  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {}

  @Get('google/redirect')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req, @Res({ passthrough: true }) res: Response) {
    const user = req.user;
    const token = await this.authService.generateJWT({ id: user.id, email: user.email });
    res.cookie('jwt', token.access_token, { httpOnly: true, secure: false, sameSite: 'strict', maxAge: 1000 * 60 * 60 * 24 });
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return { redirectUrl: `${frontendUrl}/home?token=${token.access_token}`, user };
  }

  @Get('verify')
  @UseGuards(JwtAuthGuard)
  async verify(@Req() req) { return { user: req.user }; }


   @Post('logout')
  async logoutGet(@Res({ passthrough: true }) res: Response) {
    try {
      res.clearCookie('jwt', {
        httpOnly: true,
        secure: false,
        sameSite: 'strict'
      });
      
      return { 
        message: 'Logout exitoso',
        success: true 
      };
    } catch (error) {
      console.error('Logout error:', error);
      throw new InternalServerErrorException('Error al cerrar sesión');
    }
  }
}
