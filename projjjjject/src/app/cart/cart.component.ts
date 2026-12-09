import { NavbarComponent } from '../navbar/navbar.component';
import { Component, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { PageBase } from '../page.base';
import { Product, CartItem } from '../api.service';

@Component({selector:'app-cart',standalone:true,imports:[NavbarComponent, RouterLink,FormsModule],templateUrl:'./cart.component.html',styles:[':host { display: contents; }']})
export class CartComponent extends PageBase {
 pageTitle='Foodie | Cart'; css=["cart.css", "style.css"];
 get items(){return this.api.cartItems();}
 loading=signal(true);
 pending=signal(false);
 cartMessage=signal('');
 override error(e:unknown){super.error(e);this.cartMessage.set(this.message);}
 override ngOnInit(){super.ngOnInit();void this.load();}
 async load(){this.loading.set(true);try{if(this.api.loggedIn())await this.api.syncCart();}catch(e){this.error(e);}finally{this.loading.set(false);}}
 get subtotal(){return this.items.reduce((s,i)=>s+i.price*i.quantity,0);}
 get count(){return this.api.cartCount();}
 async change(i:CartItem,n:number){if(this.pending())return;this.pending.set(true);this.cartMessage.set('');try{await this.api.quantity(i,n);}catch(e){this.error(e);}finally{this.pending.set(false);}}
 async remove(i:CartItem){if(this.pending())return;this.pending.set(true);this.cartMessage.set('');try{await this.api.remove(i);}catch(e){this.error(e);}finally{this.pending.set(false);}}
 async checkout(){if(this.pending()||!this.items.length)return;this.pending.set(true);this.cartMessage.set('');try{await this.api.checkout();this.cartMessage.set('Order placed successfully!');}catch(e){this.error(e);}finally{this.pending.set(false);}}
}
