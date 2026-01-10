import { Injectable, OnModuleInit } from '@nestjs/common';
import { ClientService } from '../client/client.service';
import { ProductService } from '../product/product.service';
import { OrderService } from '../order/order.service';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    private readonly clientService: ClientService,
    private readonly productService: ProductService,
    private readonly orderService: OrderService,
  ) {}

  async onModuleInit() {
    await this.seedClients();
    await this.seedProducts();
    await this.seedOrders(); // <--- Executa por último pois depende dos outros dois
  }

  // --- 1. SEED CLIENTES ---
  async seedClients() {
    const clientes = await this.clientService.findAll({});
    
    if (clientes.length > 0) {
      console.log('🌱 [Clientes] Banco já populado. Pulando seed.');
      return;
    }

    console.log('🌱 [Clientes] Banco vazio. Criando clientes...');

    const initialClients = [
      {
        name: 'Recrutador da Zoppy',
        email: 'recrutador@zoppy.com.br',
        phone: '11999999999',
        document: '11122233344',
        zipCode: '01001000',
        street: 'Av Paulista',
        number: '1000'
      },
      {
        name: 'Guilherme Dev FullStack',
        email: 'guilherme@dev.com',
        phone: '31988888888',
        document: '55566677788',
        zipCode: '30000000',
        street: 'Rua do Código',
        number: '404'
      },
    ];

    for (const client of initialClients) {
      await this.clientService.createClient(client);
    }

    console.log('✅ [Clientes] Concluído!');
  }

  // --- 2. SEED PRODUTOS ---
  async seedProducts() {
    const products = await this.productService.findAll({});

    if (products.length > 0) {
      console.log('🌱 [Produtos] Banco já populado. Pulando seed.');
      return;
    }

    console.log('🌱 [Produtos] Criando produtos...');

    const initialProducts = [
      {
        name: 'iPhone 15 Pro Max',
        description: 'Smartphone Apple com 256GB',
        price: 8500.00,
        stock: 50,
      },
      {
        name: 'MacBook Air M2',
        description: 'Notebook leve e potente para devs',
        price: 7200.00,
        stock: 20,
      },
      {
        name: 'Fone Bluetooth Sony',
        description: 'Cancelamento de ruído top de linha',
        price: 1500.00,
        stock: 100,
      },
      {
        name: 'Monitor Dell 27 4K',
        description: 'Monitor para produtividade',
        price: 2500.00,
        stock: 30,
      }
    ];

    for (const prod of initialProducts) {
      await this.productService.create(prod);
    }
    console.log('✅ [Produtos] Concluído!');
  }

  // --- 3. SEED PEDIDOS (O Pulo do Gato) ---
  async seedOrders() {
    const orders = await this.orderService.findAll();

    if (orders.length > 0) {
      console.log('🌱 [Pedidos] Banco já populado. Pulando seed.');
      return;
    }

    console.log('🌱 [Pedidos] Criando pedidos...');

    // A. Buscamos os dados REAIS do banco para pegar os UUIDs gerados
    const allClients = await this.clientService.findAll({});
    const allProducts = await this.productService.findAll({});

    if (allClients.length === 0 || allProducts.length === 0) {
      console.log('⚠️ [Pedidos] Não há clientes ou produtos suficientes para criar pedidos.');
      return;
    }

    // Pegamos referências (Assumindo que o seed anterior funcionou)
    const clientRecrutador = allClients[0];
    const clientGuilherme = allClients[1];
    
    const iphone = allProducts.find(p => p.name.includes('iPhone'));
    const macbook = allProducts.find(p => p.name.includes('MacBook'));
    const fone = allProducts.find(p => p.name.includes('Fone'));

    // B. Criamos os Pedidos
    // Pedido 1: Recrutador comprou 1 iPhone e 1 Fone
    await this.orderService.create({
      clientId: clientRecrutador.id,
      items: [
        { productId: iphone.id, quantity: 1 },
        { productId: fone.id, quantity: 1 }
      ]
    });

    // Pedido 2: Guilherme comprou 2 Macbooks (Ostentação)
    await this.orderService.create({
      clientId: clientGuilherme.id,
      items: [
        { productId: macbook.id, quantity: 2 }
      ]
    });

    console.log('✅ [Pedidos] Concluído!');
  }
}