import { NavbarComponent } from '../navbar/navbar.component';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PageBase } from '../page.base';
import { Product, Category } from '../api.service';
@Component({selector:'app-menu',standalone:true,imports:[NavbarComponent, RouterLink,FormsModule],templateUrl:'./menu.component.html',styles:[':host { display: contents; }']})
export class MenuComponent extends PageBase {
 pageTitle='Foodie | Menu'; css=['menu.css','home-menu-cards.css'];
 products=signal<Product[]>([]); categories=signal<Category[]>([]); loading=signal(true);
 search=''; selected=new Set<number>(); vegetarian=false; spiciness=-1; minRating=0; minPrice=0; maxPrice=500;
 private revision=0; private timer?: ReturnType<typeof setTimeout>;
 get displayed(){return this.products();}
 rating(p:Product){const n=p.rate ?? p.rating; return n == null ? null : Number(n).toFixed(1);}
 override ngOnInit(){super.ngOnInit();void this.api.categories().then(c=>this.categories.set(c)).catch(e=>this.error(e));void this.load();}
 override ngOnDestroy(){this.revision++;clearTimeout(this.timer);super.ngOnDestroy();}
 toggleCategory(id:number, checked:boolean){if(checked)this.selected.add(id);else this.selected.delete(id);this.changed();}
 changed(){clearTimeout(this.timer);this.revision++;this.loading.set(true);this.timer=setTimeout(()=>void this.load(),250);}
 private async load(){
   const revision=++this.revision;this.loading.set(true);
   const filters:Record<string,string|number|boolean>={};
   if(this.search.trim())filters['Query']=this.search.trim();
   if(this.vegetarian)filters['Vegetarian']=true;
   if(this.spiciness>=0)filters['Spiciness']=this.spiciness;
   if(this.minRating>0)filters['Rate']=this.minRating;
   if(this.minPrice>0)filters['MinPrice']=this.minPrice;
   if(this.maxPrice<500)filters['MaxPrice']=this.maxPrice;
   try {
     let items:Product[];
     if(this.selected.size){const groups=await Promise.all([...this.selected].map(CategoryId=>this.api.filterProducts({...filters,CategoryId})));items=[...new Map(groups.flat().map(p=>[p.id,p])).values()];}
     else if(Object.keys(filters).length)items=await this.api.filterProducts(filters);
     else items=await this.api.products();
     if(revision===this.revision)this.products.set(items);
   }catch(e){if(revision===this.revision){this.products.set([]);this.error(e);}}
   finally{if(revision===this.revision)this.loading.set(false);}
 }
 reset(){this.search='';this.selected.clear();this.vegetarian=false;this.spiciness=-1;this.minRating=0;this.minPrice=0;this.maxPrice=500;this.message='';this.changed();}
}
