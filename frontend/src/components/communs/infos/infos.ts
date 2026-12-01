import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AgentService } from '../../../services/agentService/user-service';
import { LoginService } from '../../../services/loginService/login-service';
import { Historique } from '../../../models/historique';
import { HistoryService } from '../../../services/history-service/history-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-infos',
  imports: [ReactiveFormsModule],
  templateUrl: './infos.html',
  styleUrl: './infos.css',
})
export class Infos implements OnInit {
form!:FormGroup
successMsg=""
errmsg=""
idUser:number=0
UserSer:AgentService=inject(AgentService)
authSer:LoginService=inject(LoginService)
fb:FormBuilder=inject(FormBuilder)
historyService:HistoryService=inject(HistoryService)
router:Router=inject(Router)
ngOnInit(): void {

this.idUser=this.authSer.getUserId()
this.UserSer.getInforms(this.idUser).subscribe(d=>{
  this.form=this.fb.group({
prenom: [d.prenom, [Validators.required, Validators.minLength(2)]],
      nom: [d.nom, [Validators.required, Validators.minLength(2)]],
      email: [d.email, [Validators.required, Validators.email]],
      login: [d.login, [Validators.required, Validators.minLength(4)]],
      adresse: [d.adresse, [Validators.required]],
      numTel: [d.numTel, [Validators.required, Validators.pattern(/^[0-9]{8}$/)]]
  })
  this.form.disable()
})


}
 champInvalide(nom: string) {
    const c = this.form.get(nom);
    return c && c.invalid && c.touched;
  }

  msgErreur(nom: string): string {
    const c = this.form.get(nom);
    if (!c || !c.errors) return '';

    if (c.errors['required']) return 'Ce champ est obligatoire';
    if (c.errors['minlength']) return `Minimum ${c.errors['minlength'].requiredLength} caractères`;
    if (c.errors['email']) return 'Email invalide';
    if (c.errors['pattern']) return 'Format invalide';
    return 'Valeur invalide';
  }
  onModif(){
     if (this.form.invalid) return;

    const data = this.form.value;

    // 🔹 appel service (tu feras le service après)
    this.UserSer.updateInfos(this.idUser, data).subscribe({
      next: (res) => {
        this.successMsg = res.message;
        this.errmsg = "";

        // 🔹 Historique
        const h: Historique = {
          idUtilisateur: this.idUser,
          typeAction: "Modification profil",
          fonctionUser: this.authSer.getFonction(),
          description: "Modification des informations personnelles",
          dateAction: new Date()
        };

        this.historyService.addAgent(h).subscribe({
          error: () => console.log("Historique non enregistré")
        });
        
      },
      error: (err) => {
        this.errmsg = err.error?.message || "Erreur lors de la mise à jour";
        this.successMsg = "";
      }
    });
  }
}
