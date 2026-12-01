import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Commentaire } from '../../models/commentaire';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../models/api-response';
const URL='http://localhost:3001/comment'

@Injectable({
  providedIn: 'root',
})
export class CommentService {
 private readonly http:HttpClient=inject(HttpClient)
 addComment(c:Commentaire):Observable<ApiResponse>{
  return this.http.post<ApiResponse>(URL,c)
 }

}
