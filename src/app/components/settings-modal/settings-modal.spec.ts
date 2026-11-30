import { ChangeDetectorRef, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { SettingsModal } from './settings-modal';
import { StateService } from '../../services/state-service';
import { GameService } from '../../services/game-service';

describe('SettingsModal', () => {
  let fixture: ComponentFixture<SettingsModal>;
  let component: SettingsModal;
  let element: HTMLElement;

  const radix = signal(16);
  const secretLength = signal(5);
  const stateMock = { radix, secretLength, setGameStatus: vi.fn() };
  const gameMock = { setRadix: vi.fn(), setSecretLength: vi.fn(), startRound: vi.fn() };

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const dialog = () => element.querySelector<HTMLDialogElement>('dialog')!;
  const radios = () =>
    Array.from(element.querySelectorAll<HTMLInputElement>('.settings-modal__radio-input'));
  const radixButtons = () =>
    Array.from(element.querySelectorAll<HTMLButtonElement>('.settings-modal__choice'));
  const selectedRadix = () =>
    element.querySelector('.settings-modal__choice--selected')?.textContent?.trim();
  const checkedLength = () => radios().find((radio) => radio.checked)?.value;
  const count = () => element.querySelector('.settings-modal__count')?.textContent?.trim();
  const button = (label: string) =>
    Array.from(element.querySelectorAll<HTMLButtonElement>('.settings-modal__actions button')).find(
      (b) => b.textContent?.trim() === label,
    )!;

  const clickRadix = async (value: number) => {
    radixButtons()
      .find((b) => b.value === String(value))!
      .click();
    await render();
  };

  const chooseLength = async (value: number) => {
    const radio = radios().find((r) => r.value === String(value))!;
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
    await render();
  };

  const open = async () => {
    component.show();
    fixture.componentRef.injector.get(ChangeDetectorRef).detectChanges();
    await render();
  };

  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
      this.open = false;
    };
  });

  beforeEach(async () => {
    vi.clearAllMocks();
    radix.set(16);
    secretLength.set(5);

    await TestBed.configureTestingModule({
      imports: [SettingsModal],
      providers: [
        { provide: StateService, useValue: stateMock },
        { provide: GameService, useValue: gameMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsModal);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    await render();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('is closed by default', () => {
    expect(dialog().open).toBe(false);
  });

  describe('opening', () => {
    beforeEach(open);

    it('opens the dialog', () => {
      expect(dialog().open).toBe(true);
    });

    it('shows the current settings from the state', () => {
      expect(selectedRadix()).toBe('hex (16)');
      expect(checkedLength()).toBe('5');
      expect(count()).toBe('Possible secrets: 524160');
    });
  });

  describe('choosing settings', () => {
    beforeEach(open);

    it('selects a radix and updates the count', async () => {
      await clickRadix(10);
      expect(selectedRadix()).toBe('dec (10)');
      expect(count()).toBe('Possible secrets: 30240');
    });

    it('ignores clicks between the radix buttons', async () => {
      element.querySelector<HTMLElement>('.settings-modal__choices')!.click();
      await render();
      expect(selectedRadix()).toBe('hex (16)');
    });

    it('selects a length and updates the count', async () => {
      await chooseLength(3);
      expect(checkedLength()).toBe('3');
      expect(count()).toBe('Possible secrets: 3360');
    });

    it('bin forces length 2 and disables all length radios', async () => {
      await clickRadix(2);
      expect(checkedLength()).toBe('2');
      expect(radios().every((radio) => radio.disabled)).toBe(true);
      expect(count()).toBe('Possible secrets: 2');
    });

    it('re-enables the length radios after leaving bin', async () => {
      await clickRadix(2);
      await clickRadix(8);
      expect(radios().every((radio) => !radio.disabled)).toBe(true);
    });
  });

  describe('closing', () => {
    beforeEach(open);

    it('New game saves the chosen settings, starts a round and closes', async () => {
      await clickRadix(10);
      await chooseLength(4);
      button('New Game').click();
      await render();

      expect(stateMock.setGameStatus).toHaveBeenCalledWith('idle');
      expect(gameMock.setRadix).toHaveBeenCalledWith(10);
      expect(gameMock.setSecretLength).toHaveBeenCalledWith(4);
      expect(gameMock.startRound).toHaveBeenCalledTimes(1);
      expect(dialog().open).toBe(false);
    });

    it('Cancel closes without changing anything', async () => {
      await clickRadix(10);
      button('Cancel').click();
      await render();

      expect(dialog().open).toBe(false);
      expect(gameMock.setRadix).not.toHaveBeenCalled();
      expect(gameMock.startRound).not.toHaveBeenCalled();
    });

    it('a backdrop click closes the dialog', () => {
      dialog().dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(dialog().open).toBe(false);
    });

    it('a click inside the content keeps the dialog open', () => {
      element.querySelector<HTMLElement>('.settings-modal__content')!.click();
      expect(dialog().open).toBe(true);
    });

    it('reopening after Cancel shows the saved settings again', async () => {
      await clickRadix(10);
      button('Cancel').click();
      await open();
      expect(selectedRadix()).toBe('hex (16)');
    });
  });
});
