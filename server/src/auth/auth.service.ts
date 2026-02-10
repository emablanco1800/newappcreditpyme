import { Injectable, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { PrismaService } from 'prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import * as nodemailer from 'nodemailer';

@Injectable()
export class AuthService {
  private pinStore = new Map<string, { pin: string; expires: number }>();

  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  // OAuth
  async findOrCreateUser(googleUser: { email: string; firstName: string; lastName?: string; picture?: string }) {
    const userData: CreateUserDto = {
      email: googleUser.email,
      firstName: googleUser.firstName,
      lastName: googleUser.lastName || '',
      password: 'oauth', // no se usará para login normal
      dni: '',
      mobilePhone: '',
      role: 'PYME',
      profilePicture: googleUser.picture || null,
    };
    return this.userService.upsertByEmail(googleUser.email, userData);
  }

  // JWT
  async generateJWT(user: { id: string; email: string; redirectAfterLogin?: string }) {
    const payload = { sub: user.id, email: user.email, redirectAfterLogin: user.redirectAfterLogin || 'home' };
    return { access_token: this.jwtService.sign(payload) };
  }

   async validateUserById(userId: string) {
    return this.userService.findOne(userId);
  }

  // Login
  async validateUser(email: string, plainPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { email }, select: { id: true, email: true, password: true } });
    if (!user) return null;
    if (!user.password || user.password === 'oauth') return null;


     console.log('Login attempt:', email, plainPassword);
    console.log('User from DB:', user);
    

    const passwordMatches = await bcrypt.compare(plainPassword, user.password);
      console.log('Password matches:', passwordMatches);
    if (!passwordMatches) return null;

    
  
    return user;
   

  }

  // Register
  async register(createUserDto: CreateUserDto) {
    const existingUser = await this.userService.findByEmail(createUserDto.email);
    if (existingUser) throw new BadRequestException('Email already exists');

    const user = await this.userService.create(createUserDto);
    return user;
  }

  // Send PIN
  async generateAndSendPin(email: string) {
    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 5 * 60 * 1000;
    this.pinStore.set(email, { pin, expires });

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false, //para Ethereal, sacar si se usa Mailtrap
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: email,
      subject: 'Your login verification PIN',
      text: `Your PIN is ${pin}. It will expire in 5 minutes.`,
    });

    return { message: 'PIN sent to your email' };
  }

  // Verify PIN
  async verifyPin(email: string, pin: string) {
    const record = this.pinStore.get(email);
    if (!record) throw new BadRequestException('PIN not found');
    if (record.expires < Date.now()) { this.pinStore.delete(email); throw new BadRequestException('PIN expired'); }
    if (record.pin !== pin) throw new BadRequestException('Invalid PIN');

    this.pinStore.delete(email);
    const user = await this.userService.findByEmail(email);
    if (!user) throw new BadRequestException('User not found');
    return user;
  }
}
