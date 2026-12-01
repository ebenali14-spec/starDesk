import { Component, inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterEvent, RouterLink } from '@angular/router';
import { TypeDemandeService } from '../../../../services/typeDemande/type-demande-service';
import { HistoryService } from '../../../../services/history-service/history-service';
import { ModeleChamp } from '../../../../models/modelechamp';
import { Historique } from '../../../../models/historique';
import { LoginService } from '../../../../services/loginService/login-service';

@Component({
  selector: 'app-type-details',
  imports: [ReactiveFormsModule,RouterLink],
  templateUrl: './type-details.html',
  styleUrl: './type-details.css',
})
export class TypeDetails implements OnInit {
  succesMsg = '';
  errmsg = '';
  idAdmin = 0;
  idType!: number;

  fb = inject(FormBuilder);
  typeService = inject(TypeDemandeService);
  historyService = inject(HistoryService);
  router = inject(Router);
  route = inject(ActivatedRoute);
loginSer:LoginService=inject(LoginService)
  modeles: ModeleChamp[] = [];
  typeForm!: FormGroup;

  ngOnInit(): void {
    this.idType = Number(this.route.snapshot.params['id']);

    this.typeForm = this.fb.group({
      nomType: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(40), Validators.pattern("^[A-Z].*$")]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      etat:["Inactif",Validators.required],
      champs: this.fb.array([]),
      documentsRequis: this.fb.array([])
    });

    this.typeService.getModeles().subscribe(data => this.modeles = data);
    this.chargerType();
  }

  get champs() {
    return this.typeForm.get('champs') as FormArray;
  }

  get documentsRequis() {
    return this.typeForm.get('documentsRequis') as FormArray;
  }

  chargerType() {
    this.idAdmin=this.loginSer.getUserId()
    this.typeService.getTypeAllDetailsById(this.idType).subscribe(type => {
      this.typeForm.patchValue({
        nomType: type.nomType,
        description: type.description,
        etat:type.etat
      });

      type.champs.forEach((ch: any) => {
        this.champs.push(this.fb.group({
          idChamp: [ch.idChamp],
          idModele: [ch.idModele, Validators.required],
          description: [ch.description, Validators.minLength(10)],
          obligatoire: [!!ch.obligatoire],
          ordre: [ch.ordre, Validators.max(this.champs.length + 1)]
        }));
      });

      type.documentsRequis.forEach((d: any) => {
        this.documentsRequis.push(this.fb.group({
          idDocumentRequis: [d.idDocumentRequis],
          nomDoc: [d.nomDoc, [Validators.required, Validators.minLength(5), Validators.maxLength(40), Validators.pattern("^[A-Z].*$")]],
          ordre: [d.ordre, Validators.max(this.documentsRequis.length + 1)]
        }));
      });
    });
  }

  AjouterChamp() {
    this.champs.push(this.fb.group({
      idChamp: [null],
      idModele: ['', Validators.required],
      description: ['', Validators.minLength(10)],
      obligatoire: [false],
      ordre: [this.champs.length + 1]
    }));
  }

  AjouterDocRequis() {
    this.documentsRequis.push(this.fb.group({
      idDocumentRequis: [null],
      nomDoc: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(40), Validators.pattern("^[A-Z].*$")]],
      ordre: [this.documentsRequis.length + 1]
    }));
  }

  supprimerChamp(index: number) {
    this.champs.removeAt(index);
  }

  supprimerDoc(index: number) {
    this.documentsRequis.removeAt(index);
  }

  soumettre() {
    const payload = {
      nomType: this.typeForm.value.nomType,
      description: this.typeForm.value.description,
      etat: this.typeForm.value.etat,
      champs: this.typeForm.value.champs,
      documentsRequis: this.typeForm.value.documentsRequis
    };

    this.typeService.updateType(this.idType, payload).subscribe({
      next: (res) => {
        this.succesMsg = res.message;
        this.errmsg = '';

        const h: Historique = {
          idUtilisateur: this.idAdmin,
          typeAction: "Modification type",
          fonctionUser: "admin",
          description: `Modification du type ${this.typeForm.value.nomType}`,
          dateAction: new Date()
        };

        this.historyService.addAgent(h).subscribe({
          error: () => console.log("Historique non enregistré")
        });

        setTimeout(() => {
          this.router.navigate(['/admin/typesList']);
        }, 2000);
      },
      error: () => {
        this.errmsg = "Erreur lors de la modification du type de demande";
        this.succesMsg = "";
      }
    });
  }

  champInvalide(control: any): boolean {
    return !!(control && control.invalid && control.touched);
  }

  messageErreur(control: any): string {
    if (!control || !control.errors || !control.touched) return '';

    if (control.errors['required']) return 'Ce champ est obligatoire';
    if (control.errors['minlength']) return `Minimum ${control.errors['minlength'].requiredLength} caractères`;
    if (control.errors['maxlength']) return `Maximum ${control.errors['maxlength'].requiredLength} caractères`;
    if (control.errors['min']) return `Valeur minimale : ${control.errors['min'].min}`;
    if (control.errors['max']) return `Valeur maximale : ${control.errors['max'].max}`;
    if (control.errors['pattern']) return 'Ce champ commence par une majuscule';

    return '';
  }
  toggleEtat(event: any) {
  const checked = event.target.checked;
  this.typeForm.patchValue({
    etat: checked ? 'Actif' : 'Inactif'
  });
}

}