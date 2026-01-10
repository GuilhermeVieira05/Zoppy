import { Type } from "class-transformer";
import { IsInt, IsOptional, IsString, Min } from "class-validator";

export class FilterOrderDto {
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
    status?: string;
    
    @IsOptional()
    @IsString()
    clientId?: string;
}