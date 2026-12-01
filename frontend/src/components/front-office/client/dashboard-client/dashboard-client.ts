import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from "@angular/router";
import { DemandeService } from '../../../../services/demandeService/demande-service';
import { LoginService } from '../../../../services/loginService/login-service';

@Component({
  selector: 'app-dashboard-client',
  imports: [RouterLink],
  templateUrl: './dashboard-client.html',
  styleUrl: './dashboard-client.css',
})
export class DashboardClient implements OnInit {
dmService:DemandeService=inject(DemandeService)
auth:LoginService=inject(LoginService)
results : any[]=[]
idClient=0 ;
fullName=''
ngOnInit(): void {
  this.idClient=this.auth.getUserId()
  this.auth.getFullName(this.idClient).subscribe(d=>this.fullName=d.nom+" "+d.prenom)
  this.dmService.getDmsCountByStatut().subscribe(data=>{this.results=data})
}
getCountByStatut(statut: string): number {
  const found = this.results.find(r => r.statut === statut)
  return found ? found.total : 0
}

}