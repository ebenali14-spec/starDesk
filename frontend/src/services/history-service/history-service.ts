import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Historique } from '../../models/historique';
const URL="http://localhost:3001/history"
@Injectable({
  providedIn: 'root',
})
export class HistoryService {
private readonly http:HttpClient=inject(HttpClient)
addAgent(h:Historique):Observable<void>{ //toute sorte d'historique
  return this.http.post<void>(URL,h)
}
}
