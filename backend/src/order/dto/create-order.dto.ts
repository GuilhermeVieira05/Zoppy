import { Type } from "class-transformer";
import { IsArray, IsInt, IsNotEmpty, IsOptional, IsString, Min, ValidateNested } from "class-validator";
import { Product } from "src/product/entities/product.entity";

class CreateOrderItemDto {
    @IsString()
    @IsNotEmpty()
    productId: string;

    @IsInt()
    @Min(1)
    quantity: number;
}

export class CreateOrderDto {
    @IsString()
    @IsNotEmpty()
    clientId: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateOrderItemDto)
    items: CreateOrderItemDto[];

    @IsOptional()
    @IsString()
    status?: string;
}

export interface SaveOrderInput {
    clientId: string;
    totalAmount: number;
    items: {
        product: Product; 
        quantity: number;
        unitPrice: number;
    }[];
    status?: string;
}
