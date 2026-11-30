import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InputRow } from './input-row';

describe('InputRow', () => {
  let component: InputRow;
  let fixture: ComponentFixture<InputRow>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InputRow],
    }).compileComponents();

    fixture = TestBed.createComponent(InputRow);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
