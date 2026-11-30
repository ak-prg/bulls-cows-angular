import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HistoryRow } from './history-row';
import { Move } from '../../models/game.model';

describe('HistoryRow', () => {
  let fixture: ComponentFixture<HistoryRow>;
  let element: HTMLElement;

  const move: Move = { guess: '0a1b', bulls: 1, cows: 2 };

  const render = async (inputs: { move: Move; secret?: boolean }) => {
    fixture.componentRef.setInput('move', inputs.move);
    if (inputs.secret !== undefined) fixture.componentRef.setInput('secret', inputs.secret);
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const text = (selector: string) => element.querySelector(selector)?.textContent?.trim();

  const cellTexts = () =>
    Array.from(element.querySelectorAll('.history-row__cell'), (cell) => cell.textContent?.trim());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HistoryRow],
    }).compileComponents();

    fixture = TestBed.createComponent(HistoryRow);
    element = fixture.nativeElement;
  });

  it('should create', async () => {
    await render({ move });
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('guess row', () => {
    beforeEach(async () => {
      await render({ move });
    });

    it('renders one cell per character of the guess', () => {
      expect(cellTexts()).toEqual(['0', 'a', '1', 'b']);
    });

    it('renders bulls and cows as numbers', () => {
      expect(text('.history-row__bulls')).toBe('1');
      expect(text('.history-row__cows')).toBe('2');
    });

    it('has no secret modifiers', () => {
      expect(element.querySelector('.history-row--secret')).toBeNull();
      expect(element.querySelector('.history-row__cell--secret')).toBeNull();
      expect(element.querySelector('.history-row__result--labels')).toBeNull();
    });
  });

  describe('secret row', () => {
    beforeEach(async () => {
      await render({ move: { guess: '????', bulls: 0, cows: 0 }, secret: true });
    });

    it('renders the placeholder cells it receives', () => {
      expect(cellTexts()).toEqual(['?', '?', '?', '?']);
    });

    it('renders the Bulls and Cows labels instead of numbers', () => {
      expect(text('.history-row__bulls')).toBe('Bulls');
      expect(text('.history-row__cows')).toBe('Cows');
    });

    it('applies the secret modifiers', () => {
      expect(element.querySelector('.history-row--secret')).not.toBeNull();
      expect(element.querySelectorAll('.history-row__cell--secret').length).toBe(4);
      expect(element.querySelector('.history-row__result--labels')).not.toBeNull();
    });
  });

  it('updates when the move input changes', async () => {
    await render({ move });
    await render({ move: { guess: 'fe', bulls: 2, cows: 0 } });
    expect(cellTexts()).toEqual(['f', 'e']);
    expect(text('.history-row__bulls')).toBe('2');
  });
});
