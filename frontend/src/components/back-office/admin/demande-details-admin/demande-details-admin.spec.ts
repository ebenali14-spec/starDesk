import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DemandeDetailsAdmin } from './demande-details-admin';

describe('DemandeDetailsAdmin', () => {
  let component: DemandeDetailsAdmin;
  let fixture: ComponentFixture<DemandeDetailsAdmin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemandeDetailsAdmin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DemandeDetailsAdmin);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
