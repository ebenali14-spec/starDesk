import { Component, inject, OnInit } from '@angular/core';
import { Demande } from '../../../../models/demande';
import { DemandeService } from '../../../../services/demandeService/demande-service';
import { Router, RouterEvent, RouterLink } from '@angular/router';
import { LoginService } from '../../../../services/loginService/login-service';

@Component({
  selector: 'app-liste-demandes-agent',
  imports: [RouterLink],
  templateUrl: './liste-demandes-agent.html',
  styleUrl: './liste-demandes-agent.css',
})
export class ListeDemandesAgent implements OnInit {
  demandes:Demande[]=[]
  idAgent=0
  router:Router=inject(Router)
demandesFiltrees: Demande[] = [];
dmService:DemandeService=inject(DemandeService)
login:LoginService=inject(LoginService)
ngOnInit(): void {
  this.idAgent=this.login.getUserId()
  this.dmService.getDms_nomType(this.idAgent).subscribe(data=>{
    this.demandes=data ;
    this.demandesFiltrees=data; console.log(this.demandes)})
  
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
