import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewDemande } from './new-demande';

describe('NewDemande', () => {
  let component: NewDemande;
  let fixture: ComponentFixture<NewDemande>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewDemande]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewDemande);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
