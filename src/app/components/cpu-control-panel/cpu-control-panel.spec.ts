import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CpuControlPanel } from './cpu-control-panel';

describe('CpuControlPanel', () => {
  let component: CpuControlPanel;
  let fixture: ComponentFixture<CpuControlPanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CpuControlPanel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CpuControlPanel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
