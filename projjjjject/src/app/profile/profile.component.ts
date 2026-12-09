import { Component, inject, signal, ChangeDetectorRef } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { Subscription } from 'rxjs';
import { PageBase } from '../page.base';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({selector:'app-profile',standalone:true,imports:[NavbarComponent,RouterLink,FormsModule],templateUrl:'./profile.component.html',styles:[':host { display: contents; }']})
export class ProfileComponent extends PageBase {
 pageTitle='Foodie | Profile'; css=['profile.css','style.css'];
 private route=inject(ActivatedRoute);
 private cd=inject(ChangeDetectorRef);
 private subscription?:Subscription;
 loaded=signal(false);
 tab='personal'; showCurrent=false; showNew=false;
 profile={firstName:'',lastName:'',email:'',phone:'',address:'',age:null as number|null};
 currentPassword=''; newPassword=''; confirmPassword='';
 get validCase(){return /[a-z]/.test(this.newPassword)&&/[A-Z]/.test(this.newPassword);}
 get validNumber(){return /[0-9]/.test(this.newPassword);}
 override ngOnInit(){
   super.ngOnInit();
   if(!this.api.loggedIn()){void this.router.navigate(['/login']);return;}
   this.subscription=this.route.queryParamMap.subscribe(params=>{const tab=params.get('tab');this.tab=tab==='password'||tab==='account'?tab:'personal';});
   void this.load();
 }
 override ngOnDestroy(){this.subscription?.unsubscribe();super.ngOnDestroy();}
 async load(){
   this.busy=true; this.message='';
   try {
     const p=await this.api.getProfile();
     this.profile={firstName:p.firstName??'',lastName:p.lastName??'',email:p.email??'',phone:p.phoneNumber??'',address:p.address??'',age:p.age??null};
     this.loaded.set(true);
   } catch(e){this.error(e);} finally{this.busy=false;this.cd.markForCheck();}
 }
 async save(f:NgForm){
   if(this.busy||!this.loaded())return;
   f.control.markAllAsTouched();
   const firstName=this.profile.firstName.trim(),lastName=this.profile.lastName.trim();
   if(f.invalid||firstName.length<2||lastName.length<2||(this.profile.age!==null&&!Number.isInteger(this.profile.age))){this.message='Please enter valid personal information.';return;}
   this.busy=true;this.message='';
   try{await this.api.editProfile({firstName,lastName,phoneNumber:this.profile.phone.trim(),address:this.profile.address.trim(),age:this.profile.age});await this.load();if(!this.message)this.message='Profile updated successfully.';}catch(e){this.error(e);}finally{this.busy=false;}
 }
 async password(f:NgForm){
   if(this.busy)return;
   f.control.markAllAsTouched();
   if(f.invalid||!this.validCase||!this.validNumber||this.newPassword!==this.confirmPassword||this.currentPassword===this.newPassword){this.message='Please check password requirements and confirmation.';return;}
   this.busy=true;this.message='';
   try{await this.api.changePassword(this.currentPassword,this.newPassword,this.confirmPassword);f.resetForm();this.currentPassword='';this.newPassword='';this.confirmPassword='';this.showCurrent=false;this.showNew=false;this.message='Password updated successfully.';}catch(e){this.error(e);}finally{this.busy=false;}
 }
 async remove(){
   if(this.busy||!window.confirm('Permanently delete your account? This cannot be undone.'))return;
   this.busy=true;this.message='';
   try{await this.api.deleteAccount();await this.router.navigate(['/register']);}catch(e){this.error(e);}finally{this.busy=false;}
 }
 logout(){this.api.logout();void this.router.navigate(['/login']);}
}
