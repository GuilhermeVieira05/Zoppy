// src/database/database.module.ts
import { Module } from '@nestjs/common';
import { SeedService } from './initialData'; 
import { ClientModule } from '../client/client.module';
import { ProductModule } from '../product/product.module';
import { OrderModule } from '../order/order.module';

@Module({
  imports: [
    ClientModule,  
    ProductModule,  
    OrderModule    
  ],
  providers: [
    SeedService 
  ],
  exports: [SeedService]
})
export class DatabaseModule {}