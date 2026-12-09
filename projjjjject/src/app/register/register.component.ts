import { NavbarComponent } from '../navbar/navbar.component';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { PageBase } from '../page.base';

@Component({selector:'app-register', standalone:true, imports:[NavbarComponent, RouterLink, FormsModule], templateUrl:'./register.component.html', styles:[':host { display: contents; }']})
export class RegisterComponent extends PageBase {
  pageTitle = 'Foodie | Register';
  css = ['register.css'];
  showPassword = false;
  readonly passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}$/;
  override ngOnInit() { super.ngOnInit(); if (this.api.loggedIn()) void this.router.navigate(['/']); }
  async submit(form: NgForm) {
    if (this.busy) return;
    this.message = '';
    form.control.markAllAsTouched();
    const value = form.value;
    const firstName = String(value.firstName ?? '').trim();
    const lastName = String(value.lastName ?? '').trim();
    const email = String(value.email ?? '').trim();
    const password = String(value.password ?? '');
    if (!firstName || !lastName) { this.message = 'Enter your first and last name.'; return; }
    if (form.controls['email']?.invalid || !email) { this.message = 'Enter a valid email address.'; return; }
    if (!this.passwordPattern.test(password)) { this.message = 'Password must contain at least 8 characters, uppercase and lowercase letters, and a number.'; return; }
    if (form.invalid) { this.message = 'Please check all required fields.'; return; }
    this.busy = true;
    try {
      await this.api.register({firstName, lastName, email, password});
      await this.router.navigate(['/login'], {queryParams:{registered:'1'}});
    } catch (error) {
      if (error instanceof HttpErrorResponse) {
        const body = error.error;
        const detail = body?.detail ?? body?.message ?? body?.errors ?? body?.title ?? body;
        this.message = error.status === 0 ? 'Cannot connect to the server. Check your internet connection.' : typeof detail === 'string' && detail ? detail : detail && typeof detail === 'object' ? JSON.stringify(detail) : `Registration failed (HTTP ${error.status}).`;
      } else { this.error(error); }
    } finally { this.busy = false; }
  }
}
