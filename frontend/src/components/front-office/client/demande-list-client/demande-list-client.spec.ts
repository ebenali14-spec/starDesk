import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DemandeListClient } from './demande-list-client';

describe('DemandeListClient', () => {
  let component: DemandeListClient;
  let fixture: ComponentFixture<DemandeListClient>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemandeListClient]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DemandeListClient);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
