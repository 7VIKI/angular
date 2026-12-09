import { ApiService } from './api.service';
import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
@Component({selector:'app-root', standalone:true, imports:[RouterOutlet], template:'<router-outlet></router-outlet>', styles:[':host { display: contents; }']})
export class AppComponent {
 private readonly api = inject(ApiService);
 constructor() { if (this.api.loggedIn()) void this.api.syncCart().catch(() => undefined); }
}
