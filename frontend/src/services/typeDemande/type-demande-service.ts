import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ModeleChamp } from '../../models/modelechamp';
import { TypeDemande, TypeDemandeAdd } from '../../models/typedemande';
import { ApiResponse } from '../../models/api-response';
import { DocumentRequis } from '../../models/documentrequis';
import { Champ } from '../../models/champ';
import { ObjChampModele } from '../../models/obj-champ-modele';
const URL="http://localhost:3001/typeDemande"
@Injectable({
  providedIn: 'root',
})
export class TypeDemandeService {
  
  private readonly http=inject(HttpClient)
getModeles():Observable<ModeleChamp[]>{
  return this.http.get<ModeleChamp[]>(URL+"/modeles/all")
}
getAlltypes():Observable<TypeDemande[]>{
  return this.http.get<TypeDemande[]>(URL+"/all")
}
addType(type:TypeDemandeAdd):Observable<ApiResponse>{
  return this.http.post<ApiResponse>(URL,type)
}
getTypesActifs():Observable<TypeDemande[]>{
  return this.http.get<TypeDemande[]>(URL+"/actifs")
}
getTypeById(id:number):Observable<TypeDemande>{
  return this.http.get<TypeDemande>(URL+"/"+id)
}
getDocsByID(id:number):Observable<DocumentRequis[]>{
  return this.http.get<DocumentRequis[]>(URL+"/"+id+"/documentsRequis")}
getChampsByID(id:number):Observable<ObjChampModele[]>{
  return this.http.get<ObjChampModele[]>(URL+"/"+id+"/champs")} //obj combinaison champ+modeleChamp


updateType(id: number, data: any) :Observable<ApiResponse> {
  return this.http.put<ApiResponse>(URL +`/${id}`, data);
}
getTypeAllDetailsById(id:number):Observable<TypeDemande>{
  return this.http.get<TypeDemande>(URL+"/"+id+"/all")
}
}

