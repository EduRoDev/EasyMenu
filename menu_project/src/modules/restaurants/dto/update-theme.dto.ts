import { IsObject } from 'class-validator';

export class UpdateThemeDto {
    @IsObject()
    themeConfig!: Record<string, any>;
}       