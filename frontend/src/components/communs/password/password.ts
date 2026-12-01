import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HistoryService } from '../../../services/history-service/history-service';
import { Router } from '@angular/router';
import { AgentService } from '../../../services/agentService/user-service';
import { Historique } from '../../../models/historique';
import { AbstractControl, ValidationErrors } from '@angular/forms';
import { LoginService } from '../../../services/loginService/login-service';

export function passwordMatch(group: AbstractControl): ValidationErrors | null {
  const pwd = group.get('nouveauPassword')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return pwd === confirm ? null : { mismatch: true };
}

@Component({
  selector: 'app-password',
  imports: [ReactiveFormsModule],
  templateUrl: './password.html',
  styleUrl: './password.css',
})
export class Password {

  form!: FormGroup;
  fb: FormBuilder = inject(FormBuilder);
  historyService: HistoryService = inject(HistoryService);
  router: Router = inject(Router);
userService:AgentService=inject(AgentService)
login:LoginService=inject(LoginService)
  errmsg = "";
  successMsg = "";

idUtilisateur=0
  ngOnInit(): void {
      this.idUtilisateur = JSON.parse(localStorage.getItem('user') || '{}')?.id;
    this.form = this.fb.group({
      ancienPassword: ['', Validators.required],
      nouveauPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    }, { validators: this.passwordsMatch });
  }

  passwordsMatch(group: FormGroup) {
    const n = group.get('nouveauPassword')?.value;
    const c = group.get('confirmPassword')?.value;
    return n === c ? null : { mismatch: true };
  }

  champInvalide(nom: string) {
    const c = this.form.get(nom);
    return c && c.invalid && c.touched;
  }

  msgErreur(nom: string): string {
    const c = this.form.get(nom);
    if (!c || !c.errors) return '';
    if (c.errors['required']) return 'Ce champ est obligatoire';
    if (c.errors['minlength']) return 'Minimum 6 caractères';
    return 'Valeur invalide';
  }

  onSubmit() {
    if (this.form.invalid) return;

    const { ancienPassword, nouveauPassword } = this.form.value;

    this.userService.changePassword(this.idUtilisateur, ancienPassword, nouveauPassword)
      .subscribe({
        next: (res) => {
          this.successMsg = res.message;
          this.errmsg = "";
          this.form.reset();

          const h: Historique = {
            idUtilisateur: this.idUtilisateur,
            typeAction: "Modification mot de passe",
            fonctionUser:this.login.getFonction(),
            description: "Modification du mot de passe",
            dateAction: new Date()
          };

          this.historyService.addAgent(h).subscribe({
            error: () => console.log("Historique non enregistré")
          });
        },
        error: (err) => {
          this.errmsg = err.error?.message || "Erreur lors du changement du mot de passe";
          this.successMsg = "";
        }
      });
  }
}
