import { Directive, inject, signal, HostListener, Renderer2, OnDestroy, OnInit } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { ApiService } from './api.service';
@Directive()
export abstract class PageBase implements OnInit, OnDestroy {
 readonly api=inject(ApiService); readonly router=inject(Router); private renderer=inject(Renderer2); private doc=inject(DOCUMENT); private title=inject(Title); private links:HTMLElement[]=[];
 abstract pageTitle:string; abstract css:string[]; private readonly messageState=signal(''); private readonly busyState=signal(false);
 get message(){return this.messageState();} set message(value:string){this.messageState.set(value);}
 get busy(){return this.busyState();} set busy(value:boolean){this.busyState.set(value);}
 scrolled = false;
 @HostListener('window:scroll') onScroll(){this.scrolled=window.scrollY>10;}
 ngOnInit(){this.onScroll();this.title.setTitle(this.pageTitle); for(const file of this.css){const link=this.renderer.createElement('link');this.renderer.setAttribute(link,'rel','stylesheet');this.renderer.setAttribute(link,'href','styles/'+file);this.renderer.appendChild(this.doc.head,link);this.links.push(link);} }
 ngOnDestroy(){for(const link of this.links)this.renderer.removeChild(this.doc.head,link);}
 error(e:unknown){const x=e as {error?:{message?:string;detail?:string};message?:string};const body=(e as any)?.error; const detail=x?.error?.message ?? x?.error?.detail ?? (typeof body==='string'?body:body?JSON.stringify(body):undefined) ?? x?.message ?? 'Request failed'; this.message=String(detail);}
 async add(id:number,quantity=1){if(!this.api.loggedIn()){await this.router.navigate(['/login']);return;} if(this.busy)return;this.busy=true;this.message='';try{await this.api.add(id,quantity);this.message='Added to cart ✓';}catch(e){this.error(e);}finally{this.busy=false;}}
 price(n:number){return '$'+Number(n).toFixed(2);}
}
