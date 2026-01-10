import { Routes } from '@angular/router';
import { ClientListComponent } from './pages/client-list/client-list.component';
import { ProductListComponent } from './pages/product-list/product-list.component';
import { OrderListComponent } from './pages/order-list/order-list.component';
import { OrderDetailComponent } from './pages/order-detail/order-detail.component';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
    { 
        path: '', 
        component: HomeComponent, 
        title: 'Página Inicial' 
    },
    {
        path: 'clients',
        component: ClientListComponent,
        title: 'Lista de Clientes'
    },
    { 
        path: 'products', 
        component: ProductListComponent, 
        title: 'Lista de Produtos' 
    },
    { 
        path: 'orders', 
        component: OrderListComponent, 
        title: 'Lista de Pedidos' 
    },
    { 
        path: 'orders/:id', 
        component: OrderDetailComponent, 
        title: 'Detalhes do Pedido' 
    },
];
