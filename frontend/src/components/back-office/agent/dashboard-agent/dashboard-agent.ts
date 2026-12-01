import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AgentService } from '../../../../services/agentService/user-service';
import { Infos } from '../../../communs/infos/infos';
import { Infors } from '../../../../models/infors';
import { LoginService } from '../../../../services/loginService/login-service';

@Component({
  selector: 'app-dashboard-agent',
  imports: [RouterLink],
  templateUrl: './dashboard-agent.html',
  styleUrl: './dashboard-agent.css',
})
export class DashboardAgent implements OnInit {
dmService:AgentService=inject(AgentService)

infos!:Infors
idAgent=0 ;
fullName=''
auth:LoginService=inject(LoginService)
ngOnInit(): void {


  this.idAgent=this.auth.getUserId()
  this.auth.getFullName(this.idAgent).subscribe(d=>this.fullName=d.nom+" "+d.prenom)
  
  this.dmService.getInfos(this.idAgent).subscribe(d=>this.infos=d)
  console.log(this.infos)
}
}