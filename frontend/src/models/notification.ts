export interface Notification {
  idNotif: number;
  idDestinataire: number;
  idDemande?: number | null;
  contenu: string;
  dateCreation: Date;
  dateLecture?: Date | null;
  marqueLue: boolean;
}
