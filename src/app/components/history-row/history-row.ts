import { Component, input } from '@angular/core';
import { Move } from '../../models/game.model';

@Component({
  imports: [],
  selector: 'app-history-row',
  styleUrl: './history-row.scss',
  templateUrl: './history-row.html',
})
export class HistoryRow {
  readonly move = input.required<Move>();

  readonly secret = input(false);
}
