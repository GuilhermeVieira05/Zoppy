import { PaginatedResult } from "src/client/dto/paginated-result.dto";
import { CreateProductDto } from "../dto/create-product.dto";
import { FilterProductDto } from "../dto/filter-product.dto";
import { Product } from "../entities/product.entity";

export abstract class ProductRepository {
    abstract createProduct(data: CreateProductDto): Promise<Product>;
    abstract getProductById(id: string): Promise<Product | null>;
    abstract findAll(filters: FilterProductDto): Promise<PaginatedResult<Product>>;
    abstract update(id: string, data: Partial<CreateProductDto>): Promise<Product>;
    abstract remove(id: string): Promise<void>;
    abstract updateStock(productId: string, newStock: number): Promise<void>;
}