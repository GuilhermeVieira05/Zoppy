import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/orderItem.entity';
import { ProductModule } from 'src/product/product.module';
import { OrderRepository } from './repositories/order.repository';
import { TypeormOrderRepository } from './repositories/typeorm-order.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order]),
    TypeOrmModule.forFeature([OrderItem]),
    ProductModule
  ],
  controllers: [OrderController],
  providers: [
    OrderService,
    {
      provide: OrderRepository,
      useClass: TypeormOrderRepository
    }
  ],
  exports: [OrderService]
})
export class OrderModule {}
