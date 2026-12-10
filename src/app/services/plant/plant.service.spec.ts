import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Plant } from '../../models/plant/plant.model';
import { SupabaseService } from '../supabase.service';

import { PlantCacheService } from './plant-cache.service';
import { PlantService } from './plant.service';

describe('PlantService', () => {
  let service: PlantService;
  const cachedPlant: Plant = {
    id: 1,
    name: 'Cached plant',
    image: 'cached.jpg',
    watering_interval_days: 5,
    seeding_time: new Date('2026-01-01T00:00:00.000Z'),
    health: 8,
    growth_state: 'vegetative',
    created_at: new Date('2026-01-01T00:00:00.000Z'),
    updated_at: new Date('2026-01-01T00:00:00.000Z'),
  };
  const remotePlant: Plant = {
    ...cachedPlant,
    id: 2,
    name: 'Remote plant',
  };
  const cache = {
    getPlants: vi.fn<() => Promise<Plant[]>>(),
    replacePlants: vi.fn<(plants: Plant[]) => Promise<void>>(),
    upsertPlant: vi.fn<(plant: Plant) => Promise<void>>(),
  };
  const select = vi.fn();
  const single = vi.fn();
  const insertSelect = vi.fn(() => ({ single }));
  const insert = vi.fn(() => ({ select: insertSelect }));
  const from = vi.fn(() => ({ select, insert }));
  const onlineDescriptor = Object.getOwnPropertyDescriptor(navigator, 'onLine');

  beforeEach(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    cache.getPlants.mockClear();
    cache.replacePlants.mockClear();
    cache.upsertPlant.mockClear();
    select.mockClear();
    single.mockClear();
    insertSelect.mockClear();
    insert.mockClear();
    cache.getPlants.mockResolvedValue([cachedPlant]);
    cache.replacePlants.mockResolvedValue();
    cache.upsertPlant.mockResolvedValue();
    single.mockResolvedValue({ data: remotePlant, error: null });
    select.mockResolvedValue({ data: [remotePlant], error: null });
    from.mockClear();

    TestBed.configureTestingModule({
      providers: [
        { provide: PlantCacheService, useValue: cache },
        { provide: SupabaseService, useValue: { client: { from } } },
      ],
    });
    service = TestBed.inject(PlantService);
  });

  afterEach(async () => {
    await Promise.resolve();
    service.ngOnDestroy();
    if (onlineDescriptor) {
      Object.defineProperty(navigator, 'onLine', onlineDescriptor);
    }
  });

  it('loads cached plants without contacting Supabase while offline', async () => {
    const result = await service.getPlants();

    expect(result.isOk()).toBe(true);
    expect(service.plants()).toEqual([cachedPlant]);
    expect(from).not.toHaveBeenCalled();
  });

  it('loads a cached plant detail while offline', async () => {
    const result = await service.getPlantById(cachedPlant.id);

    expect(result.isOk()).toBe(true);
    expect(result._unsafeUnwrap()).toEqual(cachedPlant);
    expect(from).not.toHaveBeenCalled();
  });

  it('refreshes the cache from Supabase when online', async () => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });

    const result = await service.getPlants();

    expect(result.isOk()).toBe(true);
    expect(service.plants().map((plant) => plant.name)).toEqual(['Remote plant']);
    expect(cache.replacePlants).toHaveBeenCalledWith([expect.objectContaining({ id: 2 })]);
  });

  it('uses the cache when Supabase cannot be reached', async () => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    select.mockResolvedValue({ data: null, error: { message: 'Network request failed' } });

    const result = await service.getPlants();

    expect(result.isOk()).toBe(true);
    expect(service.plants()).toEqual([cachedPlant]);
  });

  it('caches a plant after saving it to Supabase', async () => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });

    const result = await service.savePlant({
      name: remotePlant.name,
      image: remotePlant.image,
      watering_interval_days: remotePlant.watering_interval_days,
      last_watered: undefined,
      weeks_until_harvest: undefined,
      seeding_time: remotePlant.seeding_time,
      health: remotePlant.health,
      growth_state: remotePlant.growth_state,
    });

    expect(result.isOk()).toBe(true);
    expect(cache.upsertPlant).toHaveBeenCalledWith(expect.objectContaining({ id: remotePlant.id }));
  });

  it('syncs Supabase when the Capacitor network reports reconnection', async () => {
    await service.getPlants();
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    window.dispatchEvent(new Event('online'));

    await vi.waitFor(() => expect(select).toHaveBeenCalled());

    expect(service.plants().map((plant) => plant.name)).toEqual(['Remote plant']);
  });
});
