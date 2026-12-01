import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Utilisateur } from '../../../models/utilisateur';

@Component({
  selector: 'app-error',
  imports: [RouterLink],
  templateUrl: './error.html',
  styleUrl: './error.css',
})
export class Error implements OnInit {
  user!:Utilisateur
  router:Router=inject(Router)
ngOnInit(): void {
 this.user=JSON.parse(localStorage.getItem('user')??"null")
}
goback(){
if(this.user!==null)
 this.router.navigate([`${this.user.fonction}/dashboard`])
else
 this.router.navigate([`home`])

}
}
