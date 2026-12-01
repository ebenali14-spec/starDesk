import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from "@angular/router";
import { Utilisateur } from '../../../models/utilisateur';
import { LoginService } from '../../../services/loginService/login-service';

@Component({
  selector: 'app-gestionprofil',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './gestionprofil.html',
  styleUrl: './gestionprofil.css',
})
export class Gestionprofil implements OnInit {
router:Router=inject(Router)
user!:Utilisateur
ngOnInit(): void {
this.user=JSON.parse(localStorage.getItem("user") ?? "null")
}
goBack(){
this.router.navigate([`/${this.user.fonction}/dashboard`])
}
}
