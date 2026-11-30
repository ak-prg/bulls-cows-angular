import { inject, Service, signal } from '@angular/core';
import { GameStatus, Round, RoundStat, StatsByCategory } from '../models/game.model';
import { StorageService } from './storage-service';
import { getCategoryKey, getTop10 } from '../utils/state-utils';
import { DEFAULT_BASE, DEFAULT_LENGTH, EMPTY_ROUND } from '../constants/constants';

@Service()
export class StateService {
  private storage = inject(StorageService);

  private readonly roundData = signal<Readonly<Round>>(EMPTY_ROUND);

  private readonly statisticsData = signal<StatsByCategory>(this.storage.fetchData());

  private readonly gameStatusState = signal<GameStatus>('idle');

  private readonly radixData = signal<number>(DEFAULT_BASE);

  private readonly secretLengthData = signal<number>(DEFAULT_LENGTH);

  readonly round = this.roundData.asReadonly();

  readonly statistics = this.statisticsData.asReadonly();

  readonly gameStatus = this.gameStatusState.asReadonly();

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

  setGameStatus(state: GameStatus): void {
    this.gameStatusState.set(state);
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
      const currectCategoryKey = getCategoryKey(newStat.secretLength, newStat.radix);
      const updatedList = getTop10([...(data[currectCategoryKey] ?? []), newStat]);
      return { ...data, [currectCategoryKey]: updatedList };
    });
  }

  private persistStats(): void {
    this.storage.persistData(this.statisticsData());
  }
}
