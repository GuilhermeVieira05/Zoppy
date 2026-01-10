import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductRepository } from './repositories/product.repository';
import { FilterProductDto } from './dto/filter-product.dto';

@Injectable()
export class ProductService {

  constructor(
    private readonly productRepo: ProductRepository,
  ) {}

  create(createProductDto: CreateProductDto) {
    return this.productRepo.createProduct(createProductDto);
  }

  async findAll(filters: FilterProductDto) {
    if (filters.minPrice && filters.maxPrice) {
      if (filters.minPrice > filters.maxPrice) {
        throw new BadRequestException('O preço mínimo não pode ser maior que o preço máximo');
      }
    }
    
    return this.productRepo.findAll(filters);
  }

  async findOne(id: string) {
   const product = await this.productRepo.getProductById(id);
    if (!product) {
        throw new NotFoundException(`Produto ${id} não encontrado`);
    }
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    await this.findOne(id); 
    return this.productRepo.update(id, updateProductDto);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.productRepo.remove(id);
  }
}
