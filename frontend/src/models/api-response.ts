import { Commentaire } from "./commentaire";

export interface ApiResponse {
    message:string;
    idTypeDemande?:number;
    commentaire?:Commentaire
    insertId?:number;
    idDemande?:number;
    user?:any;
}
