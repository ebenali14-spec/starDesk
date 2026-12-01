import { Component, inject, OnInit } from '@angular/core';
import { Demande } from '../../../../models/demande';
import { DemandeService } from '../../../../services/demandeService/demande-service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-liste-demandes-admin',
  imports: [RouterLink],
  templateUrl: './liste-demandes-admin.html',
  styleUrl: './liste-demandes-admin.css',
})
export class ListeDemandesAdmin implements OnInit {
demandes:Demande[]=[]
demandesFiltrees: Demande[] = [];
dmService:DemandeService=inject(DemandeService)
ngOnInit(): void {
  this.dmService.getDms_nomType().subscribe(data=>{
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
