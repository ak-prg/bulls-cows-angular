import { inject, Service, signal } from '@angular/core';
import { Round, RoundStat } from '../models/game.model';
import { StorageService } from './storage-service';
import { getTop10 } from '../utils/state-utils';

@Service()
export class StateService {
  private storage = inject(StorageService);

  private readonly roundData = signal<Readonly<Round>>(null);

  private readonly statisticsData = signal<readonly RoundStat[]>(this.storage.fetchData());

  private readonly isPlayingState = signal<boolean>(false);

  private readonly radixData = signal<number>(10);

  private readonly secretLengthData = signal<number>(3);

  readonly round = this.roundData.asReadonly();

  readonly statistics = this.statisticsData.asReadonly();

  readonly isPlaying = this.isPlayingState.asReadonly();

  readonly radix = this.radixData.asReadonly();

  readonly secretLength = this.secretLengthData.asReadonly();

  updateRoundData(newProperty: Partial<Round>): void {
    this.roundData.update((data) => {
      return { ...data, ...newProperty };
    });
  }

  updateRadix(choice: number): void {
    this.radixData.set(choice);
  }

  updateSecretLength(choice: number): void {
    this.secretLengthData.set(choice);
  }

  setPlaying(state: boolean): void {
    this.isPlayingState.set(state);
  }

  finishRound(): void {
    this.updateStats(this.createStatistics());
    this.persistStats();
  }

  private createStatistics(): RoundStat {
    const dateNow = Date.now();
    return {
      date: dateNow,
      radix: this.roundData().radix,
      secretLength: this.roundData().secretLength,
      moves: this.roundData().moves.length,
      timeMs: dateNow - this.roundData().startTime,
    };
  }

  private updateStats(newStat: RoundStat): void {
    this.statisticsData.update((data) => {
      return getTop10([...data, newStat]);
    });
  }

  private persistStats(): void {
    this.storage.persistData(this.statisticsData());
  }
}
