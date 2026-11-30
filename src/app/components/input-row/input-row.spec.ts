import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { InputRow } from './input-row';
import { StateService } from '../../services/state-service';
import { GameService } from '../../services/game-service';
import { Round } from '../../models/game.model';

describe('InputRow', () => {
  let fixture: ComponentFixture<InputRow>;
  let element: HTMLElement;

  const radix = signal(10);
  const secretLength = signal(4);
  const round = signal<Round>({
    // change: removed radix and secretLength
    secret: '9876',
    moves: [{ guess: '0123', bulls: 0, cows: 0 }],
    startTime: 0,
  });

  const stateMock = { radix, secretLength, round };
  const gameMock = { processCurrentGuess: vi.fn() };

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const inputs = () => Array.from(element.querySelectorAll<HTMLInputElement>('.input-row__input'));

  const message = () => element.querySelector('.input-row__message')?.textContent?.trim();

  const type = async (chars: string) => {
    inputs().forEach((input, i) => {
      input.value = chars[i] ?? '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await render();
  };

  const submit = async () => {
    element.querySelector<HTMLButtonElement>('.input-row__go')?.click();
    await render();
  };

  const isBlocked = (char: string) => {
    const event = new InputEvent('beforeinput', { data: char, cancelable: true, bubbles: true });
    inputs()[0].dispatchEvent(event);
    return event.defaultPrevented;
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    radix.set(10);
    secretLength.set(4);

    await TestBed.configureTestingModule({
      imports: [InputRow],
      providers: [
        { provide: StateService, useValue: stateMock },
        { provide: GameService, useValue: gameMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(InputRow);
    element = fixture.nativeElement;
    await render();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('cells', () => {
    it('renders one input per digit of the secret', () => {
      expect(inputs().length).toBe(4);
      expect(inputs()[0].getAttribute('aria-label')).toBe('Digit 1');
    });

    it('re-renders when the length changes', async () => {
      secretLength.set(6);
      await render();
      expect(inputs().length).toBe(6);
    });
  });

  describe('character filter', () => {
    it('blocks characters not allowed for the radix', () => {
      expect(isBlocked('a')).toBe(true);
      expect(isBlocked('-')).toBe(true);
    });

    it('allows valid digits', () => {
      expect(isBlocked('5')).toBe(false);
    });

    it('allows hex letters in both cases for radix 16', async () => {
      radix.set(16);
      await render();
      expect(isBlocked('f')).toBe(false);
      expect(isBlocked('F')).toBe(false);
      expect(isBlocked('g')).toBe(true);
    });

    it('allows deleting', () => {
      const event = new InputEvent('beforeinput', {
        inputType: 'deleteContentBackward',
        cancelable: true,
        bubbles: true,
      });
      inputs()[0].dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    });
  });

  describe('submitting a guess', () => {
    it('rejects an incomplete guess', async () => {
      await type('12');
      await submit();
      expect(message()).toBe('Incomplete input');
      expect(gameMock.processCurrentGuess).not.toHaveBeenCalled();
    });

    it('rejects repeated digits', async () => {
      await type('1123');
      await submit();
      expect(message()).toBe('Contains duplicates');
      expect(gameMock.processCurrentGuess).not.toHaveBeenCalled();
    });

    it('rejects a guess that was already tried', async () => {
      await type('0123');
      await submit();
      expect(message()).toBe('Already tried');
      expect(gameMock.processCurrentGuess).not.toHaveBeenCalled();
    });

    it('sends a valid guess and clears the cells', async () => {
      await type('4567');
      await submit();
      expect(gameMock.processCurrentGuess).toHaveBeenCalledWith('4567');
      expect(inputs().every((input) => input.value === '')).toBe(true);
      expect(message()).toBe('');
    });

    it('clears the error message when the user edits', async () => {
      await type('12');
      await submit();
      expect(message()).toBe('Incomplete input');
      await type('123');
      expect(message()).toBe('');
    });
  });
});
