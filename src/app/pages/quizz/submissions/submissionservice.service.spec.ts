import { TestBed } from '@angular/core/testing';

import { SubmissionserviceService } from './submissionservice.service';

describe('SubmissionserviceService', () => {
  let service: SubmissionserviceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SubmissionserviceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
