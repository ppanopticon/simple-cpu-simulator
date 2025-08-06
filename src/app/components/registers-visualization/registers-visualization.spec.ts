import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistersVisualization } from './registers-visualization';

describe('RegistersVisualization', () => {
  let component: RegistersVisualization;
  let fixture: ComponentFixture<RegistersVisualization>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistersVisualization]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegistersVisualization);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
