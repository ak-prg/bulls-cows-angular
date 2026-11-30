import { Component, ElementRef, inject, viewChild } from '@angular/core';
import {
  BASE_OPTIONS,
  DEFAULT_BASE,
  DEFAULT_LENGTH,
  LENGTH_OPTIONS,
} from '../../constants/constants';
import { StateService } from '../../services/state-service';
import { GameService } from '../../services/game-service';
import { countPossibleSecrets } from '../../utils/game-utils';

@Component({
  imports: [],
  selector: 'app-settings-modal',
  styleUrl: './settings-modal.scss',
  templateUrl: './settings-modal.html',
})
export class SettingsModal {
  private readonly game = inject(GameService);

  private readonly state = inject(StateService);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialogSettings');

  protected radix = DEFAULT_BASE;

  protected secretLength = DEFAULT_LENGTH;

  protected combinations = countPossibleSecrets(this.secretLength, this.radix);

  protected readonly radixOptions = BASE_OPTIONS;

  protected readonly lengthOptions = LENGTH_OPTIONS;

  show() {
    this.radix = this.state.radix();
    this.secretLength = this.state.secretLength();
    this.combinations = countPossibleSecrets(this.secretLength, this.radix);
    this.dialog().nativeElement.showModal();
  }

  hide() {
    this.dialog().nativeElement.close();
  }

  protected onBackdropClick(event: MouseEvent) {
    if (event.target === this.dialog().nativeElement) this.hide();
  }

  protected onLengthChoiceClick(event: Event) {
    this.secretLength = Number((event.target as HTMLInputElement).value);
    this.combinations = countPossibleSecrets(this.secretLength, this.radix);
  }

  protected onBaseChoiceClick(event: MouseEvent) {
    const val = Number((event.target as HTMLElement).closest('button')?.value);
    if (val) this.radix = val;
    if (val === 2) this.secretLength = 2;
    this.combinations = countPossibleSecrets(this.secretLength, this.radix);
  }

  protected onStartNewGame() {
    this.state.setGameStatus('idle');
    this.game.setRadix(this.radix);
    this.game.setSecretLength(this.secretLength);
    this.game.startRound();
    this.hide();
  }
}
