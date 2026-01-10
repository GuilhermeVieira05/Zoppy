import { Injectable } from "@nestjs/common";
import { ProductRepository } from "./product.repository";
import { CreateProductDto } from "../dto/create-product.dto";
import { Repository } from "typeorm/repository/Repository";
import { InjectRepository } from "@nestjs/typeorm/dist/common/typeorm.decorators";
import { Product } from "../entities/product.entity";
import { FilterProductDto } from "../dto/filter-product.dto";
import { Between } from "typeorm/find-options/operator/Between";
import { MoreThanOrEqual } from "typeorm/find-options/operator/MoreThanOrEqual";
import { LessThanOrEqual } from "typeorm/find-options/operator/LessThanOrEqual";
import { PaginatedResult } from "src/client/dto/paginated-result.dto";
import { ILike } from "typeorm";

@Injectable()
export class TypeOrmProductRepository implements ProductRepository {

    constructor(
        @InjectRepository(Product) 
        private readonly productRepo: Repository<Product>,
    ){}

    async createProduct(data: CreateProductDto): Promise<Product> {
        const product = this.productRepo.create(data);
        return this.productRepo.save(product);
    }

    async getProductById(id: string): Promise<Product | null> {
        return this.productRepo.findOneBy({id});
    }

    async findAll(filters: FilterProductDto): Promise<PaginatedResult<Product>> {
        const { limit = 10, offset = 0, name, minPrice, maxPrice } = filters;

        const where: any = {};

        if (filters.name) {
            where.name = ILike(`%${filters.name}%`);
        }

        if (minPrice && maxPrice) {
            where.price = Between(minPrice, maxPrice);
        } else if (minPrice) {
            where.price = MoreThanOrEqual(minPrice);
        } else if (maxPrice) {
            where.price = LessThanOrEqual(maxPrice);
        }
        const [data, total] = await this.productRepo.findAndCount({
            where,
            take: limit,
            skip: offset,
            order:{
                name: "ASC"
            }
        });

        return { data, total };
    }

    async update(id: string, data: Partial<CreateProductDto>): Promise<Product> {
        await this.productRepo.update(id, data);
        const updatedProduct = await this.productRepo.findOneBy({id});
        return updatedProduct;
    }

    async remove(id: string): Promise<void> {
        await this.productRepo.delete(id);
    }

    async updateStock(productId: string, newStock: number): Promise<void> {
    await this.productRepo.update(productId, { stock: newStock });
}
}