import { Component, inject } from '@angular/core';
import { CommentService } from '../../../../services/comment-service/comment-service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DemandeService } from '../../../../services/demandeService/demande-service';
import { HistoryService } from '../../../../services/history-service/history-service';
import { DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Historique } from '../../../../models/historique';
import { Commentaire } from '../../../../models/commentaire';

@Component({
  selector: 'app-demande-details-agent',
  imports: [DatePipe,RouterLink,ReactiveFormsModule,FormsModule],
  templateUrl: './demande-details-agent.html',
  styleUrl: './demande-details-agent.css',
})
export class DemandeDetailsAgent {
commentService:CommentService=inject(CommentService)
idAgent=11;
comment="";
vClient=false
showComment=false
errmsg=""
errmsgC=""
succesMsgC=""
msgSucces=""
nouveauStatut=""
  activatedRoute: ActivatedRoute = inject(ActivatedRoute);
  dmService: DemandeService = inject(DemandeService);
  historyService: HistoryService = inject(HistoryService);
  router: Router = inject(Router);
  demande: any = {};
  champsDynamiques: any[] = [];
  fichiersExistants: any[] = [];
  idDemande = this.activatedRoute.snapshot.params['id'];
  count=""
  afficher=false
 ngOnInit(): void {
    this.dmService.getDmAllDetailsByID(this.idDemande).subscribe(data => {
      this.demande = data 
      console.log(data)
      this.champsDynamiques=data.champs || [];
      this.fichiersExistants=data.fichiers || [];
      this.count=(this.demande.documentsRequis.length>0)?(this.fichiersExistants.filter(f=>f.estRequis).length+"/"+this.demande.documentsRequis.length+" documents requis"):""
    });
  }

  onDownLoad(f:any){
const url = 'http://localhost:3001/' + f.cheminFichier.slice(f.cheminFichier.lastIndexOf('\\') + 1);
window.open(url,'_blank')

}
addComment(){

let c:Commentaire={
  idDemande:this.demande.demande.idDemande,
  idAuteur:this.idAgent,
  contenu:this.comment,
  visibleClient: this.vClient,
  visibleAgent: true,
  visibleAdmin:true
}
     this.succesMsgC = ""
      
this.commentService.addComment(c).subscribe({
  next: (res) => {
  
         this.succesMsgC = res.message;
          this.showComment = false;
          this.demande.commentaires.unshift(res.commentaire)
          this.afficher=false
         this.errmsgC = "";
         console.log(this.msgSucces)
         let desc=(this.demande.demande.statut=='Approuvée')?"l'Approbation":"Le Refus"
         const h: Historique = {
                 idUtilisateur: this.idAgent, // client connecté
                 typeAction: "Ajout commentaire",
                 fonctionUser:"Agent",
                 description: `Ajout de commentaire jutifiant ${desc} de la demande ${this.demande.demande.idDemande}`,
                 dateAction: new Date()
               };
               console.log(this.succesMsgC)
         
               this.historyService.addAgent(h).subscribe({
                 error: () => console.log("Historique non enregistré")
               });
      
       },
       error: (err) => {
         console.error(err);
         this.errmsgC = err.error?.message || "Erreur lors de la modification";
         this.succesMsgC = "";
       }  
})

}
confirmerTraitement(){
  this.dmService.modifyStatut(this.idDemande,this.nouveauStatut).subscribe({
    next:(res)=>{
      this.msgSucces=res.message
      this.showComment=true
      this.demande.demande.statut=this.nouveauStatut
      const h: Historique = {
      idUtilisateur: this.idAgent, // client connecté
      typeAction: "Traitement demande",
      fonctionUser:"Agent",
      description: `Traitement de la demande${this.idDemande} par l'agent${this.idAgent}`,
      idDemande:this.idDemande,
      dateAction: new Date()
                     };
               
     this.historyService.addAgent(h).subscribe({
              error: () => console.log("Historique non enregistré")
                  });
      this.errmsg=""
    },
    error : (err)=>{
      this.errmsg=err.error.message;
      this.msgSucces=""
    }
  })
}
}
