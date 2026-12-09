import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { MenuComponent } from './menu/menu.component';
import { DetailsComponent } from './details/details.component';
import { CartComponent } from './cart/cart.component';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { ProfileComponent } from './profile/profile.component';
export const routes: Routes = [
  { path: '', component: HomeComponent, pathMatch: 'full' },
  { path: 'index.html', component: HomeComponent },
  { path: 'home', component: HomeComponent },
  { path: 'menu.html', component: MenuComponent },
  { path: 'menu', component: MenuComponent },
  { path: 'details.html', component: DetailsComponent },
  { path: 'details', component: DetailsComponent },
  { path: 'cart.html', component: CartComponent },
  { path: 'cart', component: CartComponent },
  { path: 'login.html', component: LoginComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register.html', component: RegisterComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'profile.html', component: ProfileComponent },
  { path: 'profile', component: ProfileComponent },
  { path: '**', redirectTo: '' }
];
