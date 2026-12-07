import { ConflictException, Injectable } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
    constructor(private readonly prisma: PrismaService){}

    async register(dto: RegisterDto){
        const email = dto.email.trim().toLowerCase();
        const name = dto.name.trim();

        const existing = await this.prisma.user.findUnique({
            where: {email}
        });
        if(existing){
            throw new ConflictException('Email already registered');
        }

        const passwordHash = await hash(dto.password, 10);

        return this.prisma.user.create({
            data:{
                email,
                passwordHash,
                name,
                phone: dto.phone,
                role: dto.role,
            },
            select: {id: true, email: true, name: true, role: true, createdAt: true},
        });
    }
}
