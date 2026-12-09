import { NavbarComponent } from '../navbar/navbar.component';
import { Component, inject, signal, DestroyRef } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PageBase } from '../page.base';
import { Product } from '../api.service';

@Component({selector:'app-details',standalone:true,imports:[NavbarComponent, RouterLink,FormsModule],templateUrl:'./details.component.html',styles:[':host { display: contents; }']})
export class DetailsComponent extends PageBase {
  pageTitle = 'Foodie | Details';
  css = ['details.css', 'style.css'];
  private readonly productsState = signal<Product[]>([]);
  private readonly currentState = signal<Product | undefined>(undefined);
  private readonly loadingState = signal(true);
  get products() { return this.productsState(); }
  get current() { return this.currentState(); }
  get loading() { return this.loadingState(); }
  quantity = 1;
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private requestId = 0;
  readonly stars = [1, 2, 3, 4, 5];

  override ngOnInit() {
    super.ngOnInit();
    this.api.products().then(p => this.productsState.set(p)).catch(() => undefined);
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      void this.select(Number(params.get('id')));
    });
  }
  override ngOnDestroy() {
    this.requestId++;
    super.ngOnDestroy();
  }
  private async select(id: number) {
    const requestId = ++this.requestId;
    this.currentState.set(undefined);
    this.loadingState.set(true);
    this.quantity = 1;
    this.message = '';
    try {
      const p = await this.api.product(id);
      if (requestId === this.requestId) this.currentState.set(p);
    } catch (e) {
      if (requestId === this.requestId) this.error(e);
    } finally {
      if (requestId === this.requestId) this.loadingState.set(false);
    }
  }
  get related() { return this.products.filter(p => p.id !== this.current?.id).slice(0, 3); }
  ingredients(p: Product): string[] {
    const value = p.ingredients ?? p.ingredient ?? p.components;
    return (Array.isArray(value) ? value.map(x => typeof x === 'string' ? x : x?.name ?? '') : typeof value === 'string' ? value.split(',') : []).map(x => x.trim()).filter(Boolean);
  }
  preparation(p: Product): string { return p.method ?? p.preparationMethod ?? p.preparation_method ?? p.preparation ?? ''; }
  rating(p: Product): number | null {
    const n = Number(p.rate ?? p.rating ?? p.averageRating);
    return Number.isFinite(n) && n > 0 && n <= 5 ? n : null;
  }
}
