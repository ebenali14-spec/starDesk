import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AgentAdd } from '../../components/back-office/admin/agent-add/agent-add';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../models/api-response';
import { Agent } from '../../models/agent';
import { Infors, } from '../../models/infors';
import { observableToBeFn } from 'rxjs/internal/testing/TestScheduler';
import { Historique } from '../../models/historique';
import { Utilisateur } from '../../models/utilisateur';
const URL="http://localhost:3001/agent"
@Injectable({
  providedIn: 'root',
})
export class AgentService {
private readonly http:HttpClient=inject(HttpClient)
//agent relatives
addAgent(ag:AgentAdd):Observable<ApiResponse>{
  return this.http.post<ApiResponse>(URL,ag)
}
getAgents():Observable<Agent[]>{
  return this.http.get<Agent[]>(URL)
}
getAgentById(id:number):Observable<Agent[]>{
  return this.http.get<Agent[]>(URL+"/"+id)
}
modifyAgent(id:number,ag:Agent):Observable<ApiResponse>{
  return this.http.patch<ApiResponse>(URL+"/"+id,ag)
}
toggleStatutAgent(id: number, statut:string,newAgentid:number,idAdmin:number):Observable<ApiResponse> {
  return this.http.patch<ApiResponse>( `${URL}/${id}/statut`,{statutCompte:statut,newAgentId:newAgentid,idAdmin:idAdmin});
}
getActifsAgents():Observable<Agent[]>{
  return this.http.get<Agent[]>(URL+"/actifs")
}
getInfos(idAgent:number):Observable<Infors>{ //agent
  return this.http.get<Infors>(URL+"/"+idAgent+"/dashboard")
}
getInfosAdmin():Observable<Infors>{
  return this.http.get<Infors>(URL+"/admin/dash")
}
getHist(id:number):Observable<Historique[]>{
return this.http.get<Historique[]>(URL+"/hist/"+id)
}
getInforms(id:number):Observable<Utilisateur>{
  return this.http.get<Utilisateur>(URL+"/informsUser/"+id)
}
updateInfos(id:number,user:Utilisateur):Observable<ApiResponse>{
  return this.http.put<ApiResponse>(URL+"/modifyInfos/"+id,user)
}
  changePassword(id: number, ancienPassword: string, nouveauPassword: string): Observable<ApiResponse> {
    return this.http.patch<ApiResponse>(`${URL}/${id}/changePassword`, {
      ancienPassword,
      nouveauPassword
    });
  }
// client + visitor relatives
getAllusers():Observable<Utilisateur[]>{
  return this.http.get<Utilisateur[]>(URL+"/all")
}
getClientByID(id:number):Observable<Utilisateur>{
  return this.http.get<Utilisateur>(URL+"/client/"+id)
}
modifyClient(id: number, client:Utilisateur) :Observable <ApiResponse> {
  return this.http.put<ApiResponse>(`${URL}/client/${id}`, client);
}
activerClient(id: number, idAdmin: number):Observable <ApiResponse> {
  return this.http.put<any>(`${URL}/client/${id}/activer`, { idAdmin });
}

desactiverClient(id: number, idAdmin: number):Observable <ApiResponse>  {
  return this.http.put<any>(`${URL}/client/${id}/desactiver`, { idAdmin });
}
registerClient(u:Utilisateur):Observable<ApiResponse> {
  return this.http.post<ApiResponse>(URL+"/register",u);
}


}
