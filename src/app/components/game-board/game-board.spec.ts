import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { GameBoard } from './game-board';
import { StateService } from '../../services/state-service';
import { GameService } from '../../services/game-service';
import { Move, Round } from '../../models/game.model';

describe('GameBoard', () => {
  let fixture: ComponentFixture<GameBoard>;
  let element: HTMLElement;

  const moves: Move[] = [
    { guess: '0123', bulls: 1, cows: 2 },
    { guess: '4567', bulls: 0, cows: 1 },
  ];

  const gameStatus = signal<'idle' | 'playing' | 'won'>('playing');
  const radix = signal(10);
  const secretLength = signal(4);
  const round = signal<Round>({ radix: 10, secretLength: 4, secret: '0918', moves, startTime: 0 });

  const stateMock = { gameStatus, radix, secretLength, round };
  const gameMock = { processCurrentGuess: vi.fn() };

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    gameStatus.set('playing');
    radix.set(10);
    secretLength.set(4);

    await TestBed.configureTestingModule({
      imports: [GameBoard],
      providers: [
        { provide: StateService, useValue: stateMock },
        { provide: GameService, useValue: gameMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GameBoard);
    element = fixture.nativeElement;
    await render();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the secret row with one "?" per digit', () => {
    const cells = element.querySelectorAll('.history-row__cell--secret');
    expect(cells.length).toBe(4);
    cells.forEach((cell) => expect(cell.textContent?.trim()).toBe('?'));
  });

  it('updates the secret row when the length changes', async () => {
    secretLength.set(6);
    await render();
    expect(element.querySelectorAll('.history-row__cell--secret').length).toBe(6);
  });

  it('renders one history row per move plus the secret row', () => {
    expect(element.querySelectorAll('app-history-row').length).toBe(moves.length + 1);
  });

  it('shows the input row and allowed symbols while playing', () => {
    expect(element.querySelector('app-input-row')).not.toBeNull();
    expect(element.querySelector('.game-board__symbols-list')?.textContent).toBe('0123456789');
    expect(element.querySelector('.game-board__win-message')).toBeNull();
  });

  it('shows the allowed symbols for the current radix', async () => {
    radix.set(2);
    await render();
    expect(element.querySelector('.game-board__symbols-list')?.textContent).toBe('01');
  });

  it('shows the win message and hides the input after a win', async () => {
    gameStatus.set('won');
    await render();
    expect(element.querySelector('.game-board__win-message')).not.toBeNull();
    expect(element.querySelector('app-input-row')).toBeNull();
    expect(element.querySelector('.game-board__symbols')).toBeNull();
  });

  it('shows neither input nor win message when idle', async () => {
    gameStatus.set('idle');
    await render();
    expect(element.querySelector('app-input-row')).toBeNull();
    expect(element.querySelector('.game-board__win-message')).toBeNull();
  });
});
