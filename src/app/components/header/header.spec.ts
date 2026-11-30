import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Header } from './header';
import { GameService } from '../../services/game-service';
import { StateService } from '../../services/state-service';

describe('Header', () => {
  let fixture: ComponentFixture<Header>;
  let component: Header;
  let buttons: HTMLButtonElement[];

  const gameMock = { startRound: vi.fn() };
  const stateMock = { setGameStatus: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        { provide: GameService, useValue: gameMock },
        { provide: StateService, useValue: stateMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    await fixture.whenStable();

    buttons = Array.from(fixture.nativeElement.querySelectorAll('.header__button'));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders three buttons in order', () => {
    expect(buttons.map((button) => button.textContent?.trim())).toEqual([
      'New Game',
      'Options',
      'Top 10',
    ]);
  });

  it('New game resets the status and starts a round', () => {
    buttons[0].click();
    expect(stateMock.setGameStatus).toHaveBeenCalledWith('idle');
    expect(gameMock.startRound).toHaveBeenCalledTimes(1);
  });

  it('Options emits openOptions', () => {
    const spy = vi.fn();
    component.openOptions.subscribe(spy);
    buttons[1].click();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('Top 10 emits openTop10', () => {
    const spy = vi.fn();
    component.openTop10.subscribe(spy);
    buttons[2].click();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
