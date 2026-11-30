import { inject, Service } from '@angular/core';
import {
  evaluateGuess,
  generateSecret,
  isGuessRepeated,
  isValidGuess,
  validateLengthSecret,
  validateRadixInput,
} from '../utils/game-utils';
import { StateService } from './state-service';

@Service()
export class GameService {
  private state = inject(StateService);

  setRadix(choice: number): void {
    if (this.state.gameStatus() === 'playing') return;
    if (!validateRadixInput(choice)) return;
    this.state.updateRadix(choice);
  }

  setSecretLength(choice: number): void {
    if (this.state.gameStatus() === 'playing') return;
    if (!validateLengthSecret(choice, this.state.radix())) return;
    this.state.updateSecretLength(choice);
  }

  processCurrentGuess(answer: string): void {
    if (this.state.gameStatus() !== 'playing') return;

    const guess = answer.trim();

    if (!isValidGuess(guess, this.state.round().secretLength, this.state.round().radix)) return;
    if (isGuessRepeated(guess, this.state.round().moves)) return;

    const result = evaluateGuess(this.state.round().secret, guess);
    const move = { ...result, guess };
    this.state.updateRoundData({ moves: [...this.state.round().moves, move] });
    if (move.bulls === this.state.round().secretLength) {
      this.state.finishRound();
      this.state.setGameStatus('won');
    }
  }

  startRound(): void {
    if (this.state.gameStatus() === 'playing') return;
    if (!validateLengthSecret(this.state.secretLength(), this.state.radix())) return;
    this.state.setGameStatus('playing');
    const newSecret = generateSecret(this.state.secretLength(), this.state.radix());
    this.state.updateRoundData({
      secret: newSecret,
      startTime: Date.now(),
      moves: [],
      radix: this.state.radix(),
      secretLength: this.state.secretLength(),
    });
  }
}
