import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecordsModal } from './records-modal';

describe('RecordsModal', () => {
  let component: RecordsModal;
  let fixture: ComponentFixture<RecordsModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecordsModal],
    }).compileComponents();

    fixture = TestBed.createComponent(RecordsModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
