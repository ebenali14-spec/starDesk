import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DemandeService } from '../../../../services/demandeService/demande-service';
import { HistoryService } from '../../../../services/history-service/history-service';
import { DatePipe } from '@angular/common';
import { Historique } from '../../../../models/historique';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommentService } from '../../../../services/comment-service/comment-service';
import { Commentaire } from '../../../../models/commentaire';
import { AgentService } from '../../../../services/agentService/user-service';
import { Agent } from '../../../../models/agent';
import { Affectation } from '../../../../models/affectation';
import { LoginService } from '../../../../services/loginService/login-service';

@Component({
  selector: 'app-demande-details-admin',
  imports: [DatePipe,RouterLink,ReactiveFormsModule,FormsModule],
  templateUrl: './demande-details-admin.html',
  styleUrl: './demande-details-admin.css',
})
export class DemandeDetailsAdmin {
  affectable=true
succesMsg=""
succesAffect=""
errorAffect=""
idAgentAffected=0
agentSer:AgentService=inject(AgentService)
agents:Agent[]=[]
showAffect=false
 showActions = false;
  showComment = false;
succesMsgC=''
errmsg=""
errmsgC=''
vClient=false
vAgent=false
commentService:CommentService=inject(CommentService)
idAdmin=0;
  activatedRoute: ActivatedRoute = inject(ActivatedRoute);
  dmService: DemandeService = inject(DemandeService);
  historyService: HistoryService = inject(HistoryService);
  router: Router = inject(Router);
  demande: any = {};
  champsDynamiques: any[] = [];
  fichiersExistants: any[] = [];
count=""
idDemande=0
comment=""
auth:LoginService=inject(LoginService)
  ngOnInit(): void {
    this.idAdmin=this.auth.getUserId()
      this.idDemande = this.activatedRoute.snapshot.params['id'];
    this.dmService.getDmAllDetailsByID(this.idDemande).subscribe(data => {
      this.demande = data 
      console.log(data)
      this.showActions=this.demande.demande.statut==="Traitée - En attente d'approbation"
      this.champsDynamiques=data.champs || [];
      this.fichiersExistants=data.fichiers || [];
      this.count=(this.fichiersExistants.filter(f=>f.estRequis).length+"/"+this.demande.documentsRequis.length)
    });
  }
valider(statut:string){
  this.succesMsgC = ""
       this.succesMsg=""
  this.dmService.modifyStatut(this.idDemande,statut).subscribe({
    next: (res) => {
       
       this.showActions = false;
          this.showComment = true;
         this.succesMsg = res.message;
         this.errmsg = "";
         let desc=(statut=='Approuvée')?"Approbation":"Refus"
         const h: Historique = {
                 idUtilisateur: this.idAdmin, // client connecté
                 typeAction: "Validation demande",
                 fonctionUser:"Admin",
                 description: `${desc}la demande${this.idDemande}`,
                 dateAction: new Date()
               };
         
               this.historyService.addAgent(h).subscribe({
                 error: () => console.log("Historique non enregistré")
               });
       
       },
       error: (err) => {
         console.error(err);
         this.errmsg = err.error?.message || "Erreur lors de la modification";
         this.succesMsg = "";
       }  
  })
}



onDownLoad(f:any){
const url = 'http://localhost:3001/' + f.cheminFichier.slice(f.cheminFichier.lastIndexOf('\\') + 1);
window.open(url,'_blank')

}
addComment(){
  console.log(this.vAgent)
let c:Commentaire={
  idDemande:this.demande.demande.idDemande,
  idAuteur:this.idAdmin,
  contenu:this.comment,
  visibleClient: this.vClient,
  visibleAgent: this.vAgent,
  visibleAdmin:true
}
     this.succesMsgC = ""
       this.succesMsg=""
this.commentService.addComment(c).subscribe({
  next: (res) => {
  
         this.succesMsgC = res.message;
          this.showComment = false;
          this.showActions=false
         this.errmsgC = "";
         let desc=(this.demande.demande.statut=='Approuvée')?"l'Approbation":"Le Refus"
         const h: Historique = {
                 idUtilisateur: this.idAdmin, // client connecté
                 typeAction: "Ajout commentaire",
                 fonctionUser:"Admin",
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
Afficher(){
  this.showAffect=true
  this.agentSer.getActifsAgents().subscribe(d=>{this.agents=d
    console.log("liste des agents actifs ",this.agents)
  })

}
affecter(){
let a:Affectation={
  idAdmin:this.idAdmin,
  idAgent:(this.idAgentAffected),
  idDemande:this.idDemande
}
console.log(a)
this.dmService.affectDm(a).subscribe({
  next:(response)=>{
    this.succesAffect=response.message
    this.errorAffect=""
    this.affectable=false
    this.showAffect=false
      const h: Historique = {
                 idUtilisateur: this.idAdmin, // client connecté
                 typeAction: "Affectation demande",
                 idDemande:this.idDemande,
                 fonctionUser:"Admin",
                 description: `Affectation de la demande àl'agent ${this.idAgentAffected}`,
                 dateAction: new Date()
               };
               console.log(this.succesMsgC)
         
               this.historyService.addAgent(h).subscribe({
                 error: () => console.log("Historique non enregistré")
               });

  },
  error:(error)=>{
    this.errorAffect=error.error.err
    this.succesAffect=""
  }
})
}
}
