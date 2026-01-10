import { Type } from "class-transformer";
import { IsInt, IsOptional, IsString, Min } from "class-validator";

export class FilterProductDto {
    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(1)
    limit?: number;

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(0)
    offset?: number;

    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(0)
    minPrice?: number;
    
    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(0)
    maxPrice?: number;
}