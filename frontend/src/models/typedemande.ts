import { Champ } from "./champ";
import { DocumentRequis } from "./documentrequis";

export interface TypeDemande {
  idTypeDemande: number;
  nomType: string;
  description?: string;
  champs:Champ[];
  documentsRequis:DocumentRequis[]
  etat?:string;
}
export interface TypeDemandeAdd {
  nomType: string;
  description?: string;
  champs:Champ[];
  documentsRequis:DocumentRequis[]
  etat?:string;
}