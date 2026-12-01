import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TypeDemandeService } from '../../../../services/typeDemande/type-demande-service';
import { TypeDemande } from '../../../../models/typedemande';

@Component({
  selector: 'app-types-list',
  imports: [RouterLink],
  templateUrl: './types-list.html',
  styleUrl: './types-list.css',
})
export class TypesList implements OnInit {
  list:TypeDemande[]=[]
  listFilter:TypeDemande[]=[]
  typesSer:TypeDemandeService=inject(TypeDemandeService)
ngOnInit(): void {
 this.typesSer.getAlltypes().subscribe(data=>{this.list=data;this.listFilter=data}) }
  filter(event: Event) {
  const valeur = (event.target as HTMLSelectElement).value;

  if (!valeur) {
    this.listFilter = [...this.list];
    return;
  }

  switch (valeur) {

    case 'actif':
      this.listFilter = this.list.filter(d => d.etat==="Actif");
      break;

    case 'inactif':
      this.listFilter = this.list.filter(d => d.etat==="Inactif");
      break;
  }
}

}
