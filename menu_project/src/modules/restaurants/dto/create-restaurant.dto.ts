import { IsString, IsOptional, MinLength, MaxLength, Matches } from 'class-validator';

export class CreateRestaurantDto {
    @IsString()
    @MinLength(3)
    @MaxLength(50)
    name!: string;

    @IsString()
    @MinLength(3)
    @MaxLength(50)
    @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
        message: 'Slug must be lowercase, alphanumeric, and can include hyphens',
    })
    slug!: string;

    @IsString()
    @IsOptional()
    location?: string;

    @IsString()
    @IsOptional()
    address?: string;
}