import { Service } from '@angular/core';

import type { Plant } from '../../models/plant/plant.model';

const DATABASE_NAME = 'garden-tracker';
const STORE_NAME = 'plant-cache';
const CACHE_KEY = 'plants';

type PlantsCacheRecord = {
  key: typeof CACHE_KEY;
  plants: Plant[];
};

@Service()
export class PlantCacheService {
  private database: Promise<IDBDatabase> | undefined;

  public async getPlants(): Promise<Plant[]> {
    const database = await this.openDatabase();

    return new Promise((resolve, reject) => {
      const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(CACHE_KEY);
      request.onsuccess = () => resolve((request.result as PlantsCacheRecord | undefined)?.plants ?? []);
      request.onerror = () => reject(request.error ?? new Error('Failed to read cached plants'));
    });
  }

  public async replacePlants(plants: Plant[]): Promise<void> {
    const database = await this.openDatabase();

    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).put({ key: CACHE_KEY, plants } satisfies PlantsCacheRecord);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('Failed to cache plants'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Caching plants was aborted'));
    });
  }

  public async upsertPlant(plant: Plant): Promise<void> {
    const database = await this.openDatabase();

    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(CACHE_KEY);
      request.onsuccess = () => {
        const plants = (request.result as PlantsCacheRecord | undefined)?.plants ?? [];
        const updatedPlants = plants.filter((cachedPlant) => cachedPlant.id !== plant.id);
        updatedPlants.unshift(plant);
        store.put({ key: CACHE_KEY, plants: updatedPlants } satisfies PlantsCacheRecord);
      };
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('Failed to cache plant'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Caching plant was aborted'));
    });
  }

  private openDatabase(): Promise<IDBDatabase> {
    if (this.database) {
      return this.database;
    }

    if (typeof indexedDB === 'undefined') {
      return Promise.reject(new Error('IndexedDB is unavailable'));
    }

    const opening = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore(STORE_NAME, { keyPath: 'key' });
      };
      request.onsuccess = () => {
        request.result.onversionchange = () => request.result.close();
        resolve(request.result);
      };
      request.onerror = () => reject(request.error ?? new Error('Failed to open plant cache'));
    });

    this.database = opening.catch((error: unknown) => {
      this.database = undefined;
      throw error;
    });

    return this.database;
  }
}
