import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecordsModal } from './records-modal';
import { StateService } from '../../services/state-service';
import { RoundStat, StatsByCategory } from '../../models/game.model';

describe('RecordsModal', () => {
  let fixture: ComponentFixture<RecordsModal>;
  let component: RecordsModal;
  let element: HTMLElement;

  const date = Date.UTC(2026, 10, 5, 12);

  const record = (moves: number, timeMs: number, secretLength = 4, radix = 10): RoundStat => ({
    date,
    radix,
    secretLength,
    moves,
    timeMs,
  });

  const stats: StatsByCategory = {
    '4:10': [record(3, 65_000), record(5, 30_000)],
    '2:2': [record(1, 4_000, 2, 2)],
  };

  const radix = signal(10);
  const secretLength = signal(4);
  const statistics = signal<StatsByCategory>(stats);
  const stateMock = { radix, secretLength, statistics };

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const dialog = () => element.querySelector<HTMLDialogElement>('dialog')!;
  const text = (selector: string) => element.querySelector(selector)?.textContent?.trim();
  const rows = () =>
    Array.from(element.querySelectorAll('tbody tr'), (row) =>
      Array.from(row.querySelectorAll('td'), (cell) => cell.textContent?.trim()),
    );

  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
      this.open = false;
    };
  });

  beforeEach(async () => {
    radix.set(10);
    secretLength.set(4);
    statistics.set(stats);

    await TestBed.configureTestingModule({
      imports: [RecordsModal],
      providers: [{ provide: StateService, useValue: stateMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(RecordsModal);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    await render();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the title and the current settings', () => {
    expect(text('.records-modal__title')).toBe('Top 10');
    expect(text('.records-modal__settings')).toBe('Length: 4 Base: 10');
  });

  it('lists the records of the current settings with rank, date, attempts and time', () => {
    expect(rows()).toEqual([
      ['1', '05/11/2026', '3', '01:05'],
      ['2', '05/11/2026', '5', '00:30'],
    ]);
  });

  it('switches to the records of other settings', async () => {
    radix.set(2);
    secretLength.set(2);
    await render();
    expect(text('.records-modal__settings')).toBe('Length: 2 Base: 2');
    expect(rows()).toEqual([['1', '05/11/2026', '1', '00:04']]);
  });

  it('shows an empty message when the settings have no records', async () => {
    radix.set(16);
    await render();
    expect(element.querySelector('table')).toBeNull();
    expect(text('.records-modal__empty')).toBe('No results yet');
  });

  it('updates when a new record is saved', async () => {
    statistics.set({ ...stats, '4:10': [record(2, 10_000), ...stats['4:10']] });
    await render();
    expect(rows()[0]).toEqual(['1', '05/11/2026', '2', '00:10']);
    expect(rows().length).toBe(3);
  });

  describe('opening and closing', () => {
    beforeEach(() => component.show());

    it('opens the dialog', () => {
      expect(dialog().open).toBe(true);
    });

    it('Close closes the dialog', () => {
      element.querySelector<HTMLButtonElement>('.records-modal__close')!.click();
      expect(dialog().open).toBe(false);
    });

    it('a backdrop click closes the dialog', () => {
      dialog().dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(dialog().open).toBe(false);
    });

    it('a click inside the content keeps the dialog open', () => {
      element.querySelector<HTMLElement>('.records-modal__content')!.click();
      expect(dialog().open).toBe(true);
    });
  });
});
