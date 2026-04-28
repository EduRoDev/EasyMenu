import { IsBoolean, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from "class-validator";

export class CreateMenuDto {
    @IsString()
    @MinLength(2)
    @MaxLength(100)
    name!: string;

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;


    @IsOptional()
    @IsInt()
    @Min(0)
    sortOrder?: number;
}