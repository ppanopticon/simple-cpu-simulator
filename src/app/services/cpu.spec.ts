import { TestBed } from '@angular/core/testing';

import { Cpu } from './cpu';

describe('Cpu', () => {
  let service: Cpu;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Cpu);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
