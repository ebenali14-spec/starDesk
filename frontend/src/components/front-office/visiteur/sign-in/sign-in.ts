import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AgentService } from '../../../../services/agentService/user-service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-sign-in',
  imports: [ReactiveFormsModule,RouterLink],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.css',
})
export class SignIn implements OnInit {
form!: FormGroup;
succesMsg = '';
errmsg = '';
userService:AgentService=inject(AgentService)
fb:FormBuilder=inject(FormBuilder)
ngOnInit(): void {
  this.form = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(2)]],
    prenom: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    login: ['', [Validators.required, Validators.minLength(4)]],
    cin: ['', [Validators.required, Validators.pattern(/^[0-9]{8}$/)]],
    adresse: ['', [Validators.required, Validators.minLength(5)]],
    numTel: ['', [Validators.required, Validators.pattern(/^[0-9]{8}$/)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required]
  }, { validators: this.passwordMatch });
}
passwordMatch(group: FormGroup) {
  const p = group.get('password')?.value;
  const cp = group.get('confirmPassword')?.value;
  return p === cp ? null : { mismatch: true };
}
champInvalide(control: any): boolean {
  return !!(control && control.invalid && control.touched);
}

messageErreur(control: any): string {
  if (!control || !control.errors || !control.touched) return '';

  if (control.errors['required']) return 'Ce champ est obligatoire';
  if (control.errors['minlength']) return `Minimum ${control.errors['minlength'].requiredLength} caractères`;
  if (control.errors['pattern']) return 'Format invalide';
  if (control.errors['email']) return 'Email invalide';

  return 'Valeur invalide';
}
soumettre() {
  if (this.form.invalid) return;

  const data = this.form.value;
  delete data.confirmPassword;

  this.userService.registerClient(data).subscribe({
    next: res => {
      this.succesMsg = res.message;
      this.errmsg = '';
      this.form.reset();
    },
    error: err => {
      this.errmsg = err.error?.message || "Erreur lors de l'inscription";
      this.succesMsg = '';
    }
  });
}

}
