import { Service } from '@angular/core';
import { RoundStat } from '../models/game.model';
import { LOC_STOR_KEY } from '../constants/constants';

@Service()
export class StorageService {
  fetchData(): RoundStat[] {
    return JSON.parse(localStorage.getItem(LOC_STOR_KEY) ?? '[]');
  }

  persistData(data: readonly RoundStat[]): void {
    localStorage.setItem(LOC_STOR_KEY, JSON.stringify(data));
  }
}
