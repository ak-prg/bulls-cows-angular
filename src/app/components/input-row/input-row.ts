import { Component, computed, ElementRef, inject, viewChildren } from '@angular/core';
import { StateService } from '../../services/state-service';
import {
  areDigitsUnique,
  createDigitValidator,
  isGuessLengthOk,
  isGuessRepeated,
} from '../../utils/game-utils';
import { GameService } from '../../services/game-service';

@Component({
  imports: [],
  selector: 'app-input-row',
  styleUrl: './input-row.scss',
  templateUrl: './input-row.html',
})
export class InputRow {
  private readonly state = inject(StateService);

  private readonly game = inject(GameService);

  protected userErrorMessage = '';

  protected readonly cells = computed(() =>
    Array.from({ length: this.state.secretLength() }, (_, i) => i),
  );

  private guess = '';

  // viewChildren() function in newer Angular always returns a signal
  private readonly inputs = viewChildren<ElementRef<HTMLInputElement>>('input');

  private readonly validateChar = computed(() => createDigitValidator(this.state.radix()));

  protected onBeforeInput(event: InputEvent) {
    if (event.data && !this.validateChar()(event.data)) event.preventDefault();
  }

  private validateUserGuess(guess: string): boolean {
    if (!isGuessLengthOk(guess, this.state.secretLength())) {
      this.userErrorMessage = 'Incomplete input';
      return false;
    }

    if (!areDigitsUnique(guess)) {
      this.userErrorMessage = 'Contains duplicates';
      return false;
    }

    if (isGuessRepeated(guess, this.state.round().moves)) {
      this.userErrorMessage = 'Already tried';
      return false;
    }

    return true;
  }

  protected onUserGuess() {
    if (this.validateUserGuess(this.guess)) {
      this.game.processCurrentGuess(this.guess);
      this.clearInput();
    }
  }

  protected saveInput() {
    this.guess = Array.from(this.inputs(), (input) => input.nativeElement.value).join('');
    this.userErrorMessage = '';
  }

  private clearInput() {
    this.inputs().forEach((el) => (el.nativeElement.value = ''));
    this.guess = '';
  }
}
