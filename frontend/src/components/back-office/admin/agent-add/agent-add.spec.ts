import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgentAdd } from './agent-add';

describe('AgentAdd', () => {
  let component: AgentAdd;
  let fixture: ComponentFixture<AgentAdd>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgentAdd]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AgentAdd);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
