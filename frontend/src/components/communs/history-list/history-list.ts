import { Component, inject, OnInit } from '@angular/core';
import { AgentService } from '../../../services/agentService/user-service';
import { LoginService } from '../../../services/loginService/login-service';
import { Historique } from '../../../models/historique';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-history-list',
  imports: [DatePipe],
  templateUrl: './history-list.html',
  styleUrl: './history-list.css',
})
export class HistoryList implements OnInit {
userSer:AgentService=inject(AgentService)
auth:LoginService=inject(LoginService)
idpersonne=0
hist:Historique[]=[]
ngOnInit(): void {
  this.idpersonne=this.auth.getUserId()
 this.userSer.getHist(this.idpersonne).subscribe(d=>{this.hist=d;console.log(d)}) 
}
}
