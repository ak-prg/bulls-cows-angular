import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage-service';
import { LOC_STOR_KEY } from '../constants/constants';
import { StatsByCategory } from '../models/game.model';
import { getCategoryKey } from '../utils/state-utils';

describe('StorageService', () => {
  let service: StorageService;

  const data: StatsByCategory = {
    '4:10': [{ date: 1, radix: 10, secretLength: 4, moves: 3, timeMs: 65_000 }],
    '2:2': [{ date: 2, radix: 2, secretLength: 2, moves: 1, timeMs: 4_000 }],
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(StorageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('returns an empty object when nothing is stored', () => {
    expect(service.fetchData()).toEqual({});
  });

  it('returns an empty object when the stored data is not valid JSON', () => {
    localStorage.setItem(LOC_STOR_KEY, '{broken');
    expect(service.fetchData()).toEqual({});
  });

  it('saves the data as JSON under the storage key', () => {
    service.persistData(data);
    expect(JSON.parse(localStorage.getItem(LOC_STOR_KEY)!)).toEqual(data);
  });

  it('reads back exactly what was saved', () => {
    service.persistData(data);
    expect(service.fetchData()).toEqual(data);
  });

  it('overwrites previously saved data', () => {
    service.persistData(data);
    service.persistData({});
    expect(service.fetchData()).toEqual({});
  });

  it('does not touch other localStorage keys', () => {
    localStorage.setItem('other-key', 'keep');
    service.persistData(data);
    expect(localStorage.getItem('other-key')).toBe('keep');
  });
});

describe('getCategoryKey', () => {
  it('builds the key as length:radix', () => {
    expect(getCategoryKey(4, 16)).toBe('4:16');
  });
});
