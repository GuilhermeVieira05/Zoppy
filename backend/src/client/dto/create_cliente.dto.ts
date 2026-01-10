import { IsString, IsEmail, IsPhoneNumber, IsNotEmpty, Length } from 'class-validator';

export class CreateClienteDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsPhoneNumber('BR')
    @IsNotEmpty()
    phone: string;

    @IsString()
    @IsNotEmpty()
    @Length(11, 14)
    document: string;
}