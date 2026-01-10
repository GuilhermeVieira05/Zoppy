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
    await this.seedOrders(); 
  }

  // --- 1. SEED CLIENTES ---
  async seedClients() {
    // Busca verificando se já existe
    const clientes = await this.clientService.findAll({ limit: 1 });
    
    if (clientes.total > 0) {
      console.log('🌱 [Clientes] Banco já populado. Pulando seed.');
      return;
    }

    console.log('🌱 [Clientes] Banco vazio. Criando 5 clientes...');

    const initialClients = [
      {
        name: 'Recrutador da Zoppy',
        email: 'recrutador@zoppy.com.br',
        phone: '11999999999',
        document: '94490934076', 
      },
      {
        name: 'Guilherme Dev FullStack',
        email: 'guilherme@dev.com',
        phone: '31988888888',
        document: '66712044030', 
      },
      {
        name: 'Ana Silva Gerente',
        email: 'ana.silva@empresa.com',
        phone: '21977777777',
        document: '01285711017', 
      },
      {
        name: 'Carlos Tech Lead',
        email: 'carlos.tech@startup.io',
        phone: '41966666666',
        document: '93503369015', 
      },
      {
        name: 'Marina Designer UI/UX',
        email: 'marina.art@studio.com',
        phone: '51955555555',
        document: '87752935018',
      }
    ];

    for (const client of initialClients) {
      await this.clientService.createClient(client);
    }

    console.log('✅ [Clientes] Concluído!');
  }

  // --- 2. SEED PRODUTOS ---
  async seedProducts() {
    const products = await this.productService.findAll({ limit: 1 });

    if (products.total > 0) {
      console.log('🌱 [Produtos] Banco já populado. Pulando seed.');
      return;
    }

    console.log('🌱 [Produtos] Criando 5+ produtos...');

    const initialProducts = [
      {
        name: 'iPhone 15 Pro Max',
        description: 'Smartphone Apple com 256GB Titânio',
        price: 8500.00,
        stock: 50,
      },
      {
        name: 'MacBook Air M2',
        description: 'Notebook leve e potente para devs, 16GB RAM',
        price: 7200.00,
        stock: 20,
      },
      {
        name: 'Fone Sony WH-1000XM5',
        description: 'Cancelamento de ruído top de linha',
        price: 1800.00,
        stock: 100,
      },
      {
        name: 'Monitor Dell UltraSharp 27 4K',
        description: 'Monitor IPS para produtividade e cores reais',
        price: 3200.00,
        stock: 30,
      },
      {
        name: 'Teclado Mecânico Keychron',
        description: 'Teclado sem fio switch brown',
        price: 650.00,
        stock: 45,
      },
      {
        name: 'Mouse Logitech MX Master 3S',
        description: 'Melhor mouse para produtividade',
        price: 550.00,
        stock: 60,
      }
    ];

    for (const prod of initialProducts) {
      await this.productService.create(prod); 
    }
    console.log('✅ [Produtos] Concluído!');
  }

  // --- 3. SEED PEDIDOS ---
  async seedOrders() {
    const ordersResult = await this.orderService.findAll({});

    if (ordersResult.total > 0) {
      console.log('🌱 [Pedidos] Banco já populado. Pulando seed.');
      return;
    }

    console.log('🌱 [Pedidos] Criando 5 pedidos variados...');

    const clientsResult = await this.clientService.findAll({ limit: 100 });
    const productsResult = await this.productService.findAll({ limit: 100 });

    const clients = clientsResult.data;
    const products = productsResult.data;

    if (clients.length < 5 || products.length < 5) {
      console.log('⚠️ [Pedidos] Clientes ou produtos insuficientes. Rode o seed novamente.');
      return;
    }

    // Mapeando produtos para facilitar
    const iphone = products.find(p => p.name.includes('iPhone'));
    const macbook = products.find(p => p.name.includes('MacBook'));
    const fone = products.find(p => p.name.includes('Fone'));
    const monitor = products.find(p => p.name.includes('Monitor'));
    const teclado = products.find(p => p.name.includes('Teclado'));
    const mouse = products.find(p => p.name.includes('Mouse'));

    if (!iphone || !macbook || !fone) { 
        console.log('Erro ao encontrar produtos pelo nome'); return; 
    }

    await this.orderService.create({
      clientId: clients[0].id,
      items: [
        { productId: iphone.id, quantity: 1 },
        { productId: fone.id, quantity: 1 }
      ]
    });

    await this.orderService.create({
      clientId: clients[1].id, 
      items: [
        { productId: macbook.id, quantity: 1 },
        { productId: monitor.id, quantity: 2 }, 
        { productId: teclado.id, quantity: 1 }
      ]
    });

    await this.orderService.create({
      clientId: clients[2].id, 
      items: [
        { productId: mouse.id, quantity: 5 }, 
        { productId: teclado.id, quantity: 2 }
      ]
    });

    await this.orderService.create({
      clientId: clients[3].id, 
      items: [
        { productId: monitor.id, quantity: 1 }
      ]
    });

    await this.orderService.create({
      clientId: clients[4].id, 
      items: [
        { productId: iphone.id, quantity: 1 }
      ]
    });

    console.log('✅ [Pedidos] Concluído!');
  }
}