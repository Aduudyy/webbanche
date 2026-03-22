import { Routes } from '@angular/router';

import { mainLayoutComponent } from './MainLayout/mainLayout';
import { HomeComponent } from './Home/home';
import { LoginComponent } from './Login/login';
import { AuthService } from './service/userService/AuthService';

import { userMainComponent } from './userLayout/mainLayout/mainLayout';
// import { productDetailComponent } from './userLayout/productDetail/productDetail';
import { ShoppingCartComponent } from './userLayout/ShoppingCart/shoppingCart';
import { FooterComponent } from './footer/footer';
import { productDetailComponent } from './userLayout/productDetail/productDetail';
import { CheckoutComponent } from './userLayout/checkout/Checkout';
import { Profile } from './userLayout/profile/profile';
import { adminMainLayoutComponent } from './adminLayout/mainLayout/mainLayout';
import { AdminProductComponent } from './adminLayout/admin-product/admin-product';
import { AdminOrderComponent } from './adminLayout/admin-order/admin-order';
import { AdminUserComponent } from './adminLayout/admin-user/admin-user';
import { AboutComponent } from './about/about';


export const routes: Routes = [

    {path: 'login' , component : LoginComponent},
    {   
        path: '',
        component: mainLayoutComponent,
        children:[
            {path: '',redirectTo: '/home',  pathMatch: 'full'},
            {path: 'home',component : HomeComponent},
            {path: 'about',component : AboutComponent},
            // {path: 'footer',component : FooterComponent},

        ]
    },
   
    {   
        path: 'user',
        component: userMainComponent,
        canActivate:[AuthService],
        data: { roles: ['user'] },
        children:[
            // {path: 'Header',component :   HeaderComponent},
            {path: 'home',component :   HomeComponent},
            {path: 'detail/:slug',component :   productDetailComponent},
            {path: 'shoppingCart',component :   ShoppingCartComponent},
            {path: 'checkout',component :   CheckoutComponent},
            {path: 'profile',component :   Profile},
            {path: 'about',component : AboutComponent},
            // {path: '',redirectTo: 'home',  pathMatch: 'full'},
        ]
    },
     {   
        path: 'admin',
        component: adminMainLayoutComponent,
        canActivate:[AuthService],
        data: { roles: ['admin'] },
        children:[
            // {path: 'adminHome',component :   adminMainLayoutComponent},
            {path: 'product',component :   AdminProductComponent},
            {path: 'donhang',component :   AdminOrderComponent},
            {path: 'users',component :   AdminUserComponent},
            {path:'',redirectTo:'/product', pathMatch:'full'},      
        ]
    }
    

];
