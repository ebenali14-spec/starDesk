import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ApiResponse } from '../../models/api-response';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
const URL="http://localhost:3001/authent"
@Injectable({
  providedIn: 'root',
})
export class LoginService {
  router:Router=inject(Router)
private readonly http:HttpClient=inject(HttpClient)
loginClient(login:string,password:string):Observable<ApiResponse>{
  return this.http.post<ApiResponse>(URL+'/login/client',{login,password})
} 
loginStaff(login:string,password:string,fonction:string):Observable<ApiResponse>{
  return this.http.post<ApiResponse>(URL+'/login/staff',{login,password,fonction})
} 


 

 
   getUserId(): number  {
    return this.getUser()?.id  ?? null
  }

  getUser(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  

  isClient(): boolean {
    return this.getFonction() === 'client';
  }

  isAgent(): boolean {
    return this.getFonction() === 'agent';
  }

  isAdmin(): boolean {
    return this.getFonction() === 'admin';
  }
  getFullName(id:number):Observable<any>{
    return this.http.get<any>(URL+"/"+id)
  }

 login(user: any) {
    localStorage.setItem('state', 'connected');
    localStorage.setItem('user', JSON.stringify(user));
  }

  logout(f:string) {
    localStorage.removeItem('state');
    localStorage.removeItem('user');
    if(f=='client')
    this.router.navigate(['/loginClient']);
  else
    this.router.navigate(['/loginAdmin'])
  }

  getFonction(): string {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user).fonction : 'visiteur';
  }

  isConnected(): boolean {
    return localStorage.getItem('state') === 'connected';
  }
}
