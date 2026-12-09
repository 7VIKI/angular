import { NavbarComponent } from '../navbar/navbar.component';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PageBase } from '../page.base';
import { Product } from '../api.service';
@Component({selector:'app-home',standalone:true,imports:[NavbarComponent, RouterLink,FormsModule],templateUrl:'./home.component.html',styles:[':host { display: contents; }']})
export class HomeComponent extends PageBase {
 pageTitle='Foodie | Home'; css=['style.css','home-menu-cards.css'];
 products=signal<Product[]>([]); loading=signal(true);
 override ngOnInit(){super.ngOnInit();this.api.products().then(p=>this.products.set(p)).catch(e=>this.error(e)).finally(()=>this.loading.set(false));}
 get displayed(){return this.products().slice(0,6);}
 rating(p:Product){const n=p.rate ?? p.rating; return n == null ? null : Number(n).toFixed(1);}
}
