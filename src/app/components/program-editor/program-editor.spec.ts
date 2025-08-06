import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProgramEditor } from './program-editor';

describe('ProgramEditor', () => {
  let component: ProgramEditor;
  let fixture: ComponentFixture<ProgramEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProgramEditor]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProgramEditor);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
