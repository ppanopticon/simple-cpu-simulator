import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MemoryVisualization } from './memory-visualization';

describe('MemoryVisualization', () => {
  let component: MemoryVisualization;
  let fixture: ComponentFixture<MemoryVisualization>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemoryVisualization]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MemoryVisualization);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
