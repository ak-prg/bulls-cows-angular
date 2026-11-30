import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const headerButton = (label: string) =>
    Array.from(element.querySelectorAll<HTMLButtonElement>('.header__button')).find(
      (button) => button.textContent?.trim() === label,
    )!;

  const dialog = (selector: string) => element.querySelector<HTMLDialogElement>(selector)!;

  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
      this.open = false;
    };
  });

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
    await render();
  });

  it('should create the app', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the header, board, footer and both modals', () => {
    expect(element.querySelector('app-header')).not.toBeNull();
    expect(element.querySelector('app-game-board')).not.toBeNull();
    expect(element.querySelector('app-footer')).not.toBeNull();
    expect(element.querySelector('app-records-modal')).not.toBeNull();
    expect(element.querySelector('app-settings-modal')).not.toBeNull();
  });

  it('keeps both modals closed at start', () => {
    expect(dialog('.settings-modal').open).toBe(false);
    expect(dialog('.records-modal').open).toBe(false);
  });

  it('Options opens the settings modal', async () => {
    headerButton('Options').click();
    await render();
    expect(dialog('.settings-modal').open).toBe(true);
    expect(dialog('.records-modal').open).toBe(false);
  });

  it('Top 10 opens the records modal', async () => {
    headerButton('Top 10').click();
    await render();
    expect(dialog('.records-modal').open).toBe(true);
    expect(dialog('.settings-modal').open).toBe(false);
  });
});
