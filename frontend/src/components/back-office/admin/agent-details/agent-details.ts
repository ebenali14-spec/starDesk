import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AgentService } from '../../../../services/agentService/user-service';
import { Agent } from '../../../../models/agent';
import { HistoryService } from '../../../../services/history-service/history-service';
import { Historique } from '../../../../models/historique';
import { JsonPipe } from '@angular/common';
import { LoginService } from '../../../../services/loginService/login-service';
import { Utilisateur } from '../../../../models/utilisateur';

@Component({
  selector: 'app-agent-details',
  imports: [ReactiveFormsModule, RouterLink, FormsModule],
  templateUrl: './agent-details.html',
  styleUrl: './agent-details.css',
})
export class AgentDetails implements OnInit {
agents:Agent[]=[]
idAgentAffected=0
afficherReaffect=false;
agentSer:AgentService=inject(AgentService)
activatedRoute:ActivatedRoute=inject(ActivatedRoute)
agentForm!:FormGroup
idAdmin=0;
historyService:HistoryService=inject(HistoryService)
agent!:Agent
errmsg=""
succesMsg=""
clientForm!:FormGroup
client!:Utilisateur
login:LoginService=inject(LoginService)
fb:FormBuilder=inject(FormBuilder)
router:Router=inject(Router)
fonction:string=""
idUser:number=0
ngOnInit(): void {
  this.idAdmin=this.login.getUserId()
this.idUser=this.activatedRoute.snapshot.params['id']
this.fonction=this.activatedRoute.snapshot.params['fonction']
if(this.fonction==="Agent"){
  this.agentSer.getAgentById(this.idUser).subscribe(d=>{
  this.agent=d[0]
  console.log(d[0].statutCompte.length)
console.log(this.agent)
console.log('Agent complet:', this.agent);
    console.log('nom:', this.agent.nom);
    console.log('prenom:', this.agent.prenom);
    console.log('email:', this.agent.email);
this.agentForm = this.fb.group({
  nom: [this.agent.nom, [Validators.required, Validators.minLength(2)]],
  prenom: [this.agent.prenom, [Validators.required, Validators.minLength(2)]],
  cin: [this.agent.cin, [Validators.required, Validators.pattern(/^[0-9]{8}$/), Validators.maxLength(8)]],
  adresse: [this.agent.adresse, [Validators.required, Validators.minLength(5)]],
  email: [this.agent.email, [Validators.required, Validators.email]],
  numTel: [this.agent.numTel, [Validators.required, Validators.pattern(/^[0-9]{8}$/), Validators.maxLength(8)]],
  login: [this.agent.login, [Validators.required, Validators.minLength(4)]],
  password: [this.agent.password, [Validators.required, Validators.minLength(6)]],
  dateEmbauche:[ this.agent.dateEmbauche ? new Date(this.agent.dateEmbauche).toISOString().split('T')[0] : '',Validators.required]
});
this.agentForm.disable()



})}
else if(this.fonction==="Client"){
   this.agentSer.getClientByID(this.idUser).subscribe(d => {
      this.client = d;

      this.clientForm = this.fb.group({
        nom: [this.client.nom, [Validators.required, Validators.minLength(2)]],
        prenom: [this.client.prenom, [Validators.required, Validators.minLength(2)]],
        cin: [this.client.cin, [Validators.required, Validators.pattern(/^[0-9]{8}$/)]],
        adresse: [this.client.adresse, [Validators.required, Validators.minLength(5)]],
        email: [this.client.email, [Validators.required, Validators.email]],
        numTel: [this.client.numTel, [Validators.required, Validators.pattern(/^[0-9]{8}$/)]],
        login: [this.client.login, [Validators.required, Validators.minLength(4)]],
        dateActivation: [
          this.client.dateActivation
            ? new Date(this.client.dateActivation).toISOString().split('T')[0]
            : '',
          Validators.required
        ]
      });

      this.clientForm.disable();
    });
}

}
modify(){
  this.agentForm.enable()
}

desactiver(){
this.afficherReaffect=true
this.agentSer.getActifsAgents().subscribe(d=>this.agents=d.filter(a=>a.idUtilisateur!=this.idUser) ) 


}
confirmDesactiver(){
  console.log(this.idAgentAffected)
    this.agentSer.toggleStatutAgent(this.idUser, 'Inactif',this.idAgentAffected,this.idAdmin).subscribe({
      next: (res) => {
        this.agent.statutCompte = 'Inactif';
        this.succesMsg = res.message;
        this.errmsg = "";

        const h: Historique = {
          idUtilisateur: this.idAdmin,
          fonctionUser: "Admin",
          typeAction: "Désactivation compte agent",
          description: `Le compte de l'agent ${this.agent.nom} ${this.agent.prenom} a été désactivé`,
          dateAction: new Date()
        };

        this.historyService.addAgent(h).subscribe();
      },
      error: err => {
        this.errmsg = err.error?.message || "Erreur lors de la désactivation";
        this.succesMsg = "";
      }
    });
}
 activer() {
    this.agentSer.toggleStatutAgent(this.idUser, 'Actif',this.idAgentAffected,this.idAdmin).subscribe({
      next: (res) => {
        this.agent.statutCompte = 'Actif';
        this.succesMsg = res.message;
        this.errmsg = "";

        const h: Historique = {
          idUtilisateur: this.idAdmin,
          fonctionUser: "Admin",
          typeAction: "Activation compte agent",
          description: `Le compte de l'agent ${this.agent.nom} ${this.agent.prenom} a été activé`,
          dateAction: new Date()
        };

        this.historyService.addAgent(h).subscribe();
      },
      error: err => {
        this.errmsg = err.error?.message || "Erreur lors de l'activation";
        this.succesMsg = "";
      }
    });
  }

toggleOnOFF() {
  const nouveauStatut = this.agent.statutCompte === 'Actif' ? 'Inactif' : 'Actif';
  if(nouveauStatut=="Inactif"){

  }
  this.agentSer.toggleStatutAgent(this.idUser, nouveauStatut,0,this.idAdmin)
    .subscribe({
      next: (res) => {
        this.succesMsg = res.message;
        this.errmsg = "";

        // Mise à jour locale
        this.agent.statutCompte = nouveauStatut;

        // 🔹 HISTORIQUE
        const h: Historique = {
          idUtilisateur: this.idAdmin,
          fonctionUser:'Admin',
          typeAction: nouveauStatut === 'Actif'
            ? "Activation compte agent"
            : "Désactivation compte agent",
          description: `Le compte de l'agent ${this.agent.nom} ${this.agent.prenom} a été ${nouveauStatut === 'Actif' ? 'activé' : 'désactivé'}`
        };

        this.historyService.addAgent(h).subscribe();
        //setTimeout(() => {
        //this.router.navigate(['/admin/agentList']);
      //}, 1500);
      
      },
      error: (err) => {
        this.errmsg = err.error?.message || "Erreur lors du changement de statut";
        this.succesMsg = "";
      }
    });
}

soumettre() {
  if (this.agentForm.invalid) return;

  const agent = this.agentForm.value;

  this.agentSer.modifyAgent(this.idUser, agent).subscribe({
    next: (res) => {
      this.succesMsg = "Agent modifié avec succès";
      this.errmsg = "";

      const h: Historique = {
        idUtilisateur: this.idAdmin, // admin connecté
        typeAction: "Modification agent",
        fonctionUser:"Admin",
        description: `Modification de l'agent ${agent.nom} ${agent.prenom}`,
        dateAction: new Date()
      };

      this.historyService.addAgent(h).subscribe({
        error: () => console.log("Historique non enregistré")
      });

      this.agentForm.disable();

      setTimeout(() => {
        this.router.navigate(['/admin/userList']);
      }, 3000);
    },

    error: (err) => {
      this.errmsg = err.error?.msg || "Erreur lors de la modification";
      this.succesMsg = "";
    }
  });
}


champInvalide(control: any): boolean {
  return !!(control && control.invalid && control.touched);
}
messageErreur(control: any): string {
  if (!control || !control.errors || !control.touched) return '';

  if (control.errors['required'])
    return 'Ce champ est obligatoire';

  if (control.errors['minlength'])
    return `Minimum ${control.errors['minlength'].requiredLength} caractères`;

  if (control.errors['maxlength'])
    return `Maximum ${control.errors['maxlength'].requiredLength} caractères`;

  if (control.errors['min'])
    return `Valeur minimale : ${control.errors['min'].min}`;

  if (control.errors['max'])
    return `Valeur maximale : ${control.errors['max'].max}`;


 if (control.errors['pattern']) {
      return ' Ce champ se compose de chiffres uniquement';
    }
  return 'Valeur invalide';
}


/// upper part : agent
/// lower part : client
 modifyClient() {
    this.clientForm.enable();
  }
   
  soumettreClient() {
  if (this.clientForm.invalid) return;

  const client = this.clientForm.value;

  this.agentSer.modifyClient(this.idUser, client).subscribe({
    next: (res) => {
      this.succesMsg = res.message;
      this.errmsg = "";

      const h: Historique = {
        idUtilisateur: this.idAdmin,
        fonctionUser: "Admin",
        typeAction: "Modification client",
        description: `Modification du client ${client.nom} ${client.prenom}`,
        dateAction: new Date()
      };

      this.historyService.addAgent(h).subscribe({
        error: () => console.log("Historique non enregistré")
      });

      this.clientForm.disable();
    },
    error: err => {
      this.errmsg = err.error?.message || "Erreur lors de la modification";
      this.succesMsg = "";
    }
  });
}


activerClient() {
  this.agentSer.activerClient(this.idUser, this.idAdmin).subscribe({
    next: (res) => {
      this.client.statutCompte = 'Actif';
      this.succesMsg = res.message;
      this.errmsg = "";

      const h: Historique = {
        idUtilisateur: this.idAdmin,
        fonctionUser: "Admin",
        typeAction: "Activation compte client",
        description: `Le compte du client ${this.client.nom} ${this.client.prenom} a été activé`,
        dateAction: new Date()
      };

      this.historyService.addAgent(h).subscribe();
    },
    error: err => {
      this.errmsg = err.error?.message || "Erreur lors de l’activation";
      this.succesMsg = "";
    }
  });
}

DesactiverClient() {
  this.agentSer.desactiverClient(this.idUser, this.idAdmin).subscribe({
    next: (res) => {
      this.client.statutCompte = 'Inactif';
      this.succesMsg = res.message;
      this.errmsg = "";

      const h: Historique = {
        idUtilisateur: this.idAdmin,
        fonctionUser: "Admin",
        typeAction: "Désactivation compte client",
        description: `Le compte du client ${this.client.nom} ${this.client.prenom} a été désactivé`,
        dateAction: new Date()
      };

      this.historyService.addAgent(h).subscribe();
    },
    error: err => {
      this.errmsg = err.error?.message || "Erreur lors de la désactivation";
      this.succesMsg = "";
    }
  });
}


}
