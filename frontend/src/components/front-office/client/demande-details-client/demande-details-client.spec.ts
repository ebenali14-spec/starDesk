import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DemandeDetailsClient } from './demande-details-client';

describe('DemandeDetailsClient', () => {
  let component: DemandeDetailsClient;
  let fixture: ComponentFixture<DemandeDetailsClient>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemandeDetailsClient]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DemandeDetailsClient);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
