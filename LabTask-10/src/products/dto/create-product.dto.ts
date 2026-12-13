import { IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @IsString() @MinLength(2)
  name!: string;

  @IsString() @MinLength(3)
  desc!: string;

  @Type(() => Number) @IsNumber() @Min(0)
  price!: number;

  @IsOptional() @IsString()
  tag?: string;

  @IsOptional() @IsString()
  img?: string;
}
