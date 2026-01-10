import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Fluxo de Pedidos (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  }, 30000);

  afterAll(async () => {
    await app.close();
  });

  describe('Cenário: Sucesso na Jornada de Compra', () => {
    let createdClientId: string;
    let createdProductId: string;

    it('/api/clients (POST) - Deve cadastrar um cliente', async () => {
      const timestamp = Date.now();
      const documentoValido = '12345678909'; 

      const response = await request(app.getHttpServer())
        .post('/api/clients')
        .send({
          name: 'Comprador E2E',
          email: `e2e-${timestamp}@zoppy.com.br`,
          phone: '31999999999',
          document: documentoValido
        });

      if (response.status !== 201) {
        console.error('DEBUG E2E CLIENTE:', response.body);
      }

      expect(response.status).toBe(201);
      createdClientId = response.body.id;
      expect(createdClientId).toBeDefined();
    });

    it('/api/products (POST) - Deve cadastrar um produto', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/products')
        .send({
          name: 'Produto E2E',
          description: 'Teste de integração',
          price: 150.00,
          stock: 50
        })
        .expect(201);

      createdProductId = response.body.id;
    });

    it('/api/orders (POST) - Deve criar um pedido para o cliente', async () => {
      expect(createdClientId).toBeDefined();
      expect(createdProductId).toBeDefined();

      const response = await request(app.getHttpServer())
        .post('/api/orders')
        .send({
          clientId: createdClientId,
          items: [{ productId: createdProductId, quantity: 2 }]
        });

      if (response.status !== 201) {
        console.error('DEBUG E2E PEDIDO:', response.body);
      }

      expect(response.status).toBe(201);
      expect(Number(response.body.totalAmount)).toBe(300);
    });
  });

  describe('Cenário: Validação e Erros', () => {
    it('/api/clients (POST) - Deve falhar se o CPF for inválido', async () => {
      return request(app.getHttpServer())
        .post('/api/clients')
        .send({
          name: 'Erro',
          email: 'error@teste.com',
          phone: '111',
          document: '11111111111' 
        })
        .expect(400); 
    });
  });
});