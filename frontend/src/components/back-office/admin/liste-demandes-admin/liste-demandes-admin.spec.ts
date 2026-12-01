import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListeDemandesAdmin } from './liste-demandes-admin';

describe('ListeDemandesAdmin', () => {
  let component: ListeDemandesAdmin;
  let fixture: ComponentFixture<ListeDemandesAdmin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListeDemandesAdmin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListeDemandesAdmin);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
