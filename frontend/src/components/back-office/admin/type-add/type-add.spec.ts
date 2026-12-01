import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypeAdd } from './type-add';

describe('TypeAdd', () => {
  let component: TypeAdd;
  let fixture: ComponentFixture<TypeAdd>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypeAdd]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypeAdd);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
