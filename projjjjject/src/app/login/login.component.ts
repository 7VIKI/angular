import { NavbarComponent } from '../navbar/navbar.component';
import { Component, inject } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { PageBase } from '../page.base';
import { Product, CartItem } from '../api.service';

@Component({selector:'app-login',standalone:true,imports:[NavbarComponent, RouterLink,FormsModule],templateUrl:'./login.component.html',styles:[':host { display: contents; }']})
export class LoginComponent extends PageBase {
 private readonly route=inject(ActivatedRoute);
 pageTitle='Foodie | Login'; css=["login.css"];
 override ngOnInit(){super.ngOnInit();if(this.route.snapshot.queryParamMap.get('registered')==='1')this.message='Registration successful! Sign in to continue.';if(this.api.loggedIn())this.router.navigate(['/']);} async submit(f:NgForm){if(f.invalid||this.busy)return;this.busy=true;try{await this.api.login(f.value);await this.router.navigate(['/']);}catch(e){this.error(e);}finally{this.busy=false;}}
}
