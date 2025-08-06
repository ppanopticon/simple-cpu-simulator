import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CpuSimulator } from './cpu-simulator';

describe('CpuSimulator', () => {
  let component: CpuSimulator;
  let fixture: ComponentFixture<CpuSimulator>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CpuSimulator]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CpuSimulator);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
