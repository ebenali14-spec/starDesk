import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from "@angular/router";
import { LoginService } from '../../../services/loginService/login-service';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header  {
  auth :LoginService= inject(LoginService);

  get fonction(): string {
    // On lit à chaque fois que le template a besoin de la valeur
    return this.auth.getFonction();
  }

  logout() {
    this.auth.logout(this.fonction);
  }

}
