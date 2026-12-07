import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class RegisterDto{
    @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
    @IsEmail()
    email!: string;

    @IsString()
    @MinLength(8)
    password!:string;

    @IsString()
    @MinLength(2)
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    name!: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsIn(['DONOR','RECIPIENT','VOLUNTEER'])
    role!:'DONOR'|'RECIPIENT'|'VOLUNTEER';
}