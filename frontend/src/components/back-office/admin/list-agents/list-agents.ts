import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterOutlet } from "@angular/router";
import { AgentService } from '../../../../services/agentService/user-service';
import { Agent } from '../../../../models/agent';
import { Utilisateur } from '../../../../models/utilisateur';
import { FormsModule } from "@angular/forms";

@Component({
  selector: 'app-list-agents',
  imports: [RouterLink, FormsModule],
  templateUrl: './list-agents.html',
  styleUrl: './list-agents.css',
})
export class ListAgents implements OnInit {
agentS:AgentService=inject(AgentService)
users:Utilisateur[]=[]
usersFilter:Utilisateur[]=[]
role=""
statut=""
ngOnInit(): void {
 this.agentS.getAllusers().subscribe(data=>{
  this.users=data;
  console.log(data)
  this.usersFilter=data
 })
}
filterStatut(e: Event) {
  this.applyFilters();
}

filterFonction(e: Event) {
  this.applyFilters();
}


applyFilters() {
  this.usersFilter = this.users.filter(u => {
    const matchRole = !this.role || u.fonction === this.role;
    const matchStatut =
      !this.statut ||
      u.statutCompte?.toLowerCase() === this.statut.toLowerCase();

    return matchRole && matchStatut;
  });
}

}
