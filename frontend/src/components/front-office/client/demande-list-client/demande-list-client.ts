import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from "@angular/router";
import { Demande } from '../../../../models/demande';
import { TypeDemandeService } from '../../../../services/typeDemande/type-demande-service';
import { DemandeService } from '../../../../services/demandeService/demande-service';
import { LoginService } from '../../../../services/loginService/login-service';

@Component({
  selector: 'app-demande-list-client',
  imports: [RouterLink],
  templateUrl: './demande-list-client.html',
  styleUrl: './demande-list-client.css',
})
export class DemandeListClient implements OnInit {
demandes:Demande[]=[]
demandesFiltrees: Demande[] = [];
router:Router=inject(Router)
typeDeamnde:string[]= []
idClient=0;
auth:LoginService=inject(LoginService)
dmService:DemandeService=inject(DemandeService)
ngOnInit(): void {
this.idClient=this.auth.getUserId()
  this.dmService.getDms_nomType(0,this.idClient).subscribe(data=>{
    this.demandes=data ;
    this.demandesFiltrees=data

     console.log(this.demandes)})
  
  }
  filter(event: Event) {
  const valeur = (event.target as HTMLSelectElement).value;

  if (!valeur) {
    this.demandesFiltrees = [...this.demandes];
    return;
  }

  switch (valeur) {

    case 'agent':
      this.demandesFiltrees = this.demandes.filter(d => d.statut=="Traitée - En attente d'approbation");
      break;

    case 'admin':
      this.demandesFiltrees = this.demandes.filter(d => d.statut=="Refusée"|| d.statut=="Approuvée");
      break;

    case 'Soumise':
      this.demandesFiltrees = this.demandes.filter(d => d.statut === 'Soumise');
      break;

    case 'En attente':
      this.demandesFiltrees = this.demandes.filter(d =>
        d.statut.startsWith('En attente')
      );
      break;

    case 'En cours de traitement':
      this.demandesFiltrees = this.demandes.filter(d =>
        d.statut === 'En cours de traitement'
      );
      break;
  }
}


}
