import { Component, computed, inject } from '@angular/core';
import { HistoryRow } from '../history-row/history-row';
import { InputRow } from '../input-row/input-row';
import { StateService } from '../../services/state-service';
import { DIGITS } from '../../constants/constants';
import { Move } from '../../models/game.model';

@Component({
  imports: [HistoryRow, InputRow],
  selector: 'app-game-board',
  styleUrl: './game-board.scss',
  templateUrl: './game-board.html',
})
export class GameBoard {
  protected readonly state = inject(StateService);

  protected readonly charset = computed(() => DIGITS.slice(0, this.state.radix()));

  protected readonly firstRow = computed<Move>(() => ({
    guess: '?'.repeat(this.state.secretLength()),
    bulls: 0,
    cows: 0,
  }));
}
