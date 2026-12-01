import { Component, inject } from '@angular/core';
import { AgentService } from '../../../../services/agentService/user-service';
import { Infors } from '../../../../models/infors';
import { LoginService } from '../../../../services/loginService/login-service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard-admin',
  imports: [RouterLink],
  templateUrl: './dashboard-admin.html',
  styleUrl: './dashboard-admin.css',
})
export class DashboardAdmin {
dmService:AgentService=inject(AgentService)
infos!:Infors
idAdmin=0 ;
fullName=''
auth:LoginService=inject(LoginService)
userSer:AgentService=inject(AgentService)
ngOnInit(): void {
  this.idAdmin=this.auth.getUserId()
  this.auth.getFullName(this.idAdmin).subscribe(d=>this.fullName=d.nom+" "+d.prenom)
  this.userSer.getInfosAdmin().subscribe(d=>{console.log(d) ; this.infos=d})
}
}
