export interface Commentaire {
  idCommentaire?: number;
  idDemande?: number;
  idAuteur: number;
  contenu: string;
  dateCreation?: Date;
  visibleClient: boolean;
  visibleAgent: boolean;
  visibleAdmin: boolean;
}
