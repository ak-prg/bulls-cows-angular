import { Component, inject, output } from '@angular/core';
import { GameService } from '../../services/game-service';
import { StateService } from '../../services/state-service';

@Component({
  imports: [],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  readonly openOptions = output();
  readonly openTop10 = output();

  private readonly state = inject(StateService);

  protected readonly game = inject(GameService);

  protected onStartNewGame() {
    this.state.setGameStatus('idle');
    this.game.startRound();
  }
}
