import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Gestionprofil } from './gestionprofil';

describe('Gestionprofil', () => {
  let component: Gestionprofil;
  let fixture: ComponentFixture<Gestionprofil>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Gestionprofil]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Gestionprofil);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
