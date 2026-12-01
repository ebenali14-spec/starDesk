import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypesList } from './types-list';

describe('TypesList', () => {
  let component: TypesList;
  let fixture: ComponentFixture<TypesList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypesList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypesList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
