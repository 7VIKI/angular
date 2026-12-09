import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom, timeout } from 'rxjs';
export interface Category { id: number; name: string; }
export interface Product { spiciness?: number; categoryId?: number; id: number; name: string; description: string; image: string; price: number; rating?: number; ingredients?: string | (string | {name?: string})[]; ingredient?: Product['ingredients']; components?: Product['ingredients']; preparationTime?: number; preparationMethod?: string; preparation_method?: string; preparation?: string; averageRating?: number; isVegetarian?: boolean; vegetarian?: boolean; vegeterian?: boolean; rate?: number; method?: string; }
export interface CartItem extends Product { cartItemId: number; quantity: number; }
@Injectable({providedIn:'root'})
export class ApiService {
 private http = inject(HttpClient);
 private base = 'https://restaurantapi.stepacademy.ge/api/';
 private key = 'd0554fda-79b4-41ee-9fab-88290328049c';
 readonly loggedIn = signal(!!(localStorage.getItem('access_token') || localStorage.getItem('refresh_token')));
 readonly cartItems = signal<CartItem[]>([]);
 readonly cartCount = computed(() => this.cartItems().reduce((sum, item) => sum + item.quantity, 0));
 private cartQueue: Promise<unknown> = Promise.resolve();
 private session = 0;
 private enqueue<T>(action: () => Promise<T>): Promise<T> {
   const result = this.cartQueue.then(action);
   this.cartQueue = result.catch(() => undefined);
   return result;
 }
 private refreshing?: Promise<void>;
 private headers(auth=false) { let h = new HttpHeaders({'X-STEP-KEY':this.key,'Content-Type':'application/json'}); const token=localStorage.getItem('access_token'); if(auth && token) h=h.set('Authorization',`Bearer ${token}`); return h; }
 private async refresh() { const token=localStorage.getItem('refresh_token'); if(!token) throw new Error('Please sign in again.'); const r=await firstValueFrom(this.http.post<any>(this.base+'auth/refresh-access-token/'+encodeURIComponent(token),null,{headers:this.headers()}).pipe(timeout(12000))); this.store(r); }
 private store(r:any) { const d=r?.data ?? r; const token=d.accessToken ?? d.access_token ?? d.token; if(!token) throw new Error('Access token not returned'); localStorage.setItem('access_token',token); const refresh=d.refreshToken ?? d.refresh_token; if(refresh) localStorage.setItem('refresh_token',refresh); this.loggedIn.set(true); }
 async request(method:string,path:string,body?:unknown,auth=false):Promise<any> { const run=()=> path.startsWith('cart/') && method!=='GET' ? firstValueFrom(this.http.request(method,this.base+path,{body,headers:this.headers(auth),responseType:'text'}).pipe(timeout(12000))) : firstValueFrom(this.http.request<any>(method,this.base+path,{body,headers:this.headers(auth)}).pipe(timeout(12000))); try{return await run();}catch(e:any){if(auth && e.status===401 && localStorage.getItem('refresh_token')){ this.refreshing ??= this.refresh().finally(()=>this.refreshing=undefined); await this.refreshing; return run(); } throw e; } }
 async login(body:unknown){this.store(await this.request('POST','auth/login',body)); this.session++; this.cartItems.set([]); await this.syncCart().catch(() => undefined);}
 register(body:unknown){return this.request('POST','auth/register',body);}
 logout(){this.session++;this.cartItems.set([]);localStorage.removeItem('access_token');localStorage.removeItem('refresh_token');this.loggedIn.set(false);}
 async getProfile(): Promise<any> {
   const r = await this.request('GET', 'users/profile', undefined, true);
   this.checkResult(r);
   return r?.data ?? r;
 }
 private checkResult(r: any): void {
   const result = r?.data ?? r;
   if (r?.isSuccess === false || result?.isSuccess === false) throw new Error(r?.error?.message ?? result?.error?.message ?? 'Request failed');
 }
 async editProfile(body: {firstName:string; lastName:string; phoneNumber:string; address:string; age:number|null}) {
   this.checkResult(await this.request('PUT', 'users/edit', body, true));
 }
 async changePassword(oldPassword:string, newPassword:string, confirmPassword:string) {
   this.checkResult(await this.request('PUT', 'users/change-password', {oldPassword,newPassword,confirmPassword}, true));
 }
 async deleteAccount() {
   this.checkResult(await this.request('DELETE', 'users/delete', undefined, true));
   this.logout();
 }
 async products():Promise<Product[]> {const r=await this.request('GET','products');const items=r?.data?.products ?? r?.products ?? r?.data ?? r; if(!Array.isArray(items)) throw new Error('Invalid product response');return items.map(p=>({...p,price:Number(p.price)}));}
 async categories(): Promise<Category[]> {
   const r = await this.request('GET','categories');
   const items = r?.data ?? r;
   if (!Array.isArray(items)) throw new Error('Invalid category response');
   return items.map(c => ({id: Number(c.id), name: String(c.name ?? '')}));
 }
 async filterProducts(filters: Record<string, string | number | boolean>): Promise<Product[]> {
   const all: Product[] = [];
   for (let page = 1; ; page++) {
     const params = new URLSearchParams();
     for (const [key, value] of Object.entries(filters)) params.set(key, String(value));
     params.set('Take','10'); params.set('Page',String(page));
     const r = await this.request('GET','products/filter?' + params.toString());
     const data = r?.data ?? r;
     if (data?.isSuccess === false) throw new Error(data.error?.message ?? 'Filter failed');
     const items = data?.products ?? data;
     if (!Array.isArray(items)) throw new Error('Invalid product response');
     all.push(...items.map(p => ({...p, price:Number(p.price)})));
     if (!data?.hasMore || !items.length) return all;
     if (page >= 100) throw new Error('Too many product pages');
   }
 }
 async product(id: number): Promise<Product> {
   if (!Number.isInteger(id) || id <= 0) throw new Error('Invalid product ID');
   const r = await this.request('GET', `products/${id}`);
   if (r?.isSuccess === false) throw new Error(r.error?.message ?? 'Product not found');
   const p = r?.data ?? r;
   if (!p || Number(p.id) !== id) throw new Error('Invalid product response');
   return {...p, price: Number(p.price)};
 }
 private async readCart(): Promise<CartItem[]> {
   const r = await this.request('GET','cart?_='+Date.now(),undefined,true);
   const d = r?.data ?? r;
   const items = d?.items ?? d?.cart?.items ?? d?.cart ?? d?.products ?? d?.cartItems ?? (d == null ? [] : d);
   if (!Array.isArray(items)) throw new Error('Invalid cart response');
   return items.map(e => {
     const p = e.product;
     if (!p || !Number.isInteger(e.id) || !Number.isInteger(p.id)) throw new Error('Invalid cart item returned by STEP API');
     return {...p, id: p.id, cartItemId: e.id, quantity: Number(e.quantity), price: Number(p.price), image: p.image ?? '', name: p.name ?? 'Product', description: p.description ?? ''};
   }).filter(i => Number.isFinite(i.quantity) && i.quantity > 0);
 }
 private async updateCartState(): Promise<CartItem[]> {
   const session = this.session;
   if (!this.loggedIn()) return [];
   const items = await this.readCart();
   if (session === this.session && this.loggedIn()) this.cartItems.set(items);
   return items;
 }
 syncCart() { return this.enqueue(() => this.updateCartState()); }
 cart() { return this.syncCart(); }
 private mutateCart(method: string, path: string, body?: unknown) {
   const session = this.session;
   return this.enqueue(async () => {
     if (!this.loggedIn() || session !== this.session) throw new Error('Please sign in again.');
     const raw = await this.request(method, path, body, true);
     let result = raw;
     if (typeof raw === 'string') { try { result = JSON.parse(raw); } catch { /* plain text response */ } }
     if (result?.isSuccess === false) throw new Error(result.error?.message ?? 'Cart request failed');
     await this.updateCartState();
   });
 }
 add(id: number, quantity = 1) {
   if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(quantity) || quantity < 1) return Promise.reject(new Error('Invalid product or quantity'));
   return this.mutateCart('POST','cart/add-to-cart',{productId:id,quantity});
 }
 quantity(item: CartItem, quantity: number) {
   if (!Number.isInteger(quantity) || quantity < 0) return Promise.reject(new Error('Invalid quantity'));
   if (quantity === 0) return this.remove(item);
   return this.changeCartItem(item, quantity);
 }
 remove(item: CartItem) { return this.changeCartItem(item, 0); }
 private changeCartItem(item: CartItem, quantity: number) {
   const session = this.session;
   return this.enqueue(async () => {
     if (!this.loggedIn() || session !== this.session) throw new Error('Please sign in again.');
     const current = this.cartItems().find(p => p.cartItemId === item.cartItemId);
     if (!current || !Number.isInteger(current.cartItemId) || current.cartItemId <= 0) throw new Error('Invalid cart item ID');
     const itemId = current.cartItemId;
     const raw = quantity === 0
       ? await this.request('DELETE', `cart/remove-from-cart/${itemId}`, undefined, true)
       : await this.request('PUT', 'cart/edit-quantity', {itemId, quantity}, true);
     let result = raw;
     if (typeof raw === 'string') { try { result = JSON.parse(raw); } catch { /* plain text response */ } }
     if (result?.isSuccess === false) throw new Error(result.error?.message ?? 'Cart update failed');
     const actual = await this.updateCartState();
     const actualQuantity = actual.find(p => p.cartItemId === itemId)?.quantity ?? 0;
     if (actualQuantity !== quantity) throw new Error(`STEP API did not save the change (requested ${quantity}, server returned ${actualQuantity}).`);
   });
 }
 checkout() { return this.mutateCart('POST','cart/checkout'); }
}
