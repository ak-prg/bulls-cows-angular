import { Service } from '@angular/core';
import { StatsByCategory } from '../models/game.model';
import { LOC_STOR_KEY } from '../constants/constants';

@Service()
export class StorageService {
  fetchData(): StatsByCategory {
    try {
      return JSON.parse(localStorage.getItem(LOC_STOR_KEY) ?? '{}') ?? {};
    } catch {
      return {};
    }
  }

  persistData(data: StatsByCategory): void {
    localStorage.setItem(LOC_STOR_KEY, JSON.stringify(data));
  }
}
