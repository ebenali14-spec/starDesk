import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DemandeDetailsAgent } from './demande-details-agent';

describe('DemandeDetailsAgent', () => {
  let component: DemandeDetailsAgent;
  let fixture: ComponentFixture<DemandeDetailsAgent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemandeDetailsAgent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DemandeDetailsAgent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
