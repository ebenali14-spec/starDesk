import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../models/api-response';
import { Demande } from '../../models/demande';
import { observableToBeFn } from 'rxjs/internal/testing/TestScheduler';
import { Affectation } from '../../models/affectation';
const URL='http://localhost:3001/demande'
@Injectable({
  providedIn: 'root',
})
export class DemandeService {
private readonly http:HttpClient=inject(HttpClient)
addDemande(dm:FormData):Observable <ApiResponse>{
  return this.http.post<ApiResponse>(URL,dm)
}
getDms():Observable<Demande[]>{
  return this.http.get<Demande[]>(URL)
}
getDms_nomType(idAgent:number=0,idClient:number=0):Observable<Demande[]>{ // si pas de idagent on le met a 0
  return this.http.get<Demande[]>(URL+'/demande_NomType/'+idAgent+"/"+idClient)
}
getDmsCountByStatut():Observable<any[]>{
  return this.http.get<any[]>(URL+"/statusCount")
}
getDmAllDetailsByID(id:number):Observable<any>{
  return this.http.get<any>(URL+"/details/"+id)
}
modifyDm(dm:any):Observable<ApiResponse>{
  return this.http.put<ApiResponse>(URL+"/modify",dm)
}
deleteDm(id:number):Observable<ApiResponse>{
  return this.http.delete<ApiResponse>(URL+"/"+id)
}
modifyStatut(id:number,val:string):Observable<ApiResponse>{
  return this.http.patch<ApiResponse>(URL+"/"+id+"/editStatut",{statut:val})
}
affectDm(infos:Affectation):Observable<ApiResponse>{
  return this.http.post<ApiResponse>(URL+"/affect",infos)
}

}
