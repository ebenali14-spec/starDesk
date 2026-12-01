import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListeDemandesAgent } from './liste-demandes-agent';

describe('ListeDemandesAgent', () => {
  let component: ListeDemandesAgent;
  let fixture: ComponentFixture<ListeDemandesAgent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListeDemandesAgent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListeDemandesAgent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
