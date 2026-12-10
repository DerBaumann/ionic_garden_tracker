import { inject, Service, signal } from '@angular/core';
import type { PostgrestError } from '@supabase/supabase-js';
import { err, ok, type Result } from 'neverthrow';

import type { Plant, PlantForm } from '../../models/plant/plant.model';
import { SupabaseService } from '../supabase.service';

const PLANTS_TABLE = 'plants';

type ServiceError = PostgrestError;
type ServiceResult<T> = Result<T, ServiceError>;

@Service()
export class PlantService {
  public plants = signal<Plant[]>(MOCK_PLANTS);
  public supabase = inject(SupabaseService);

  public async savePlant(form: PlantForm): Promise<ServiceResult<Plant[]>> {
    const { data, error } = await this.supabase.client.from(PLANTS_TABLE).insert(form).select('*');
    if (error) {
      return err(error);
    }

    return ok(data as Plant[]);
  }

  public async getPlants(): Promise<ServiceResult<Plant[]>> {
    const { data, error } = await this.supabase.client.from(PLANTS_TABLE).select('*');
    if (error) {
      return err(error);
    }

    return ok(data as Plant[]);
  }
}

// TODO: Delete me!
const MOCK_PLANTS: Plant[] = [
  {
    id: 1,
    name: 'San Marzano Tomate',
    description: 'Klassische Flaschentomate für Saucen, benötigt regelmäßig Wasser und viel Sonne.',
    image: 'https://picsum.photos/seed/plant-1-tomato/400/300',
    watering_interval_days: 2,
    last_watered: new Date('2026-12-06T08:30:00Z'),
    weeks_until_harvest: 3,
    seeding_time: new Date('2026-09-10T10:00:00Z'),
    health: 9,
    growth_state: 'fruiting',
    created_at: new Date('2026-09-10T10:00:00Z'),
    updated_at: new Date('2026-12-06T08:30:00Z'),
  },
  {
    id: 2,
    name: 'Genoveser Basilikum',
    description: 'Aromatisches Küchenkraut für den sonnigen Fensterplatz.',
    image: 'https://picsum.photos/seed/plant-2-basil/400/300',
    watering_interval_days: 3,
    last_watered: new Date('2026-12-05T17:15:00Z'),
    weeks_until_harvest: 0,
    seeding_time: new Date('2026-10-01T12:00:00Z'),
    health: 10,
    growth_state: 'mature',
    created_at: new Date('2026-10-01T12:00:00Z'),
    updated_at: new Date('2026-12-05T17:15:00Z'),
  },
  {
    id: 3,
    name: 'Habanero Chili',
    description: 'Sehr scharfe Chilisorte, mag es warm und gleichmäßig feucht.',
    image: 'https://picsum.photos/seed/plant-3-chili/400/300',
    watering_interval_days: 4,
    last_watered: new Date('2026-12-04T09:00:00Z'),
    weeks_until_harvest: 6,
    seeding_time: new Date('2026-09-25T14:20:00Z'),
    health: 7,
    growth_state: 'flowering',
    created_at: new Date('2026-09-25T14:20:00Z'),
    updated_at: new Date('2026-12-04T09:00:00Z'),
  },
  {
    id: 4,
    name: 'Monstera Deliciosa',
    description: 'Pflegeleichte Zimmerpflanze mit großen geschlitzten Blättern.',
    image: 'https://picsum.photos/seed/plant-4-monstera/400/300',
    watering_interval_days: 7,
    last_watered: new Date('2026-12-01T11:00:00Z'),
    seeding_time: new Date('2025-05-14T09:00:00Z'),
    health: 8,
    growth_state: 'vegetative',
    created_at: new Date('2025-05-14T09:00:00Z'),
    updated_at: new Date('2026-12-01T11:00:00Z'),
  },
  {
    id: 5,
    name: 'Walderdbeere',
    description: 'Kleine, süße Früchte; ideal für Balkonkästen.',
    image: 'https://picsum.photos/seed/plant-5-strawberry/400/300',
    watering_interval_days: 3,
    last_watered: new Date('2026-11-20T08:00:00Z'),
    weeks_until_harvest: 4,
    seeding_time: new Date('2026-08-15T16:00:00Z'),
    health: 0,
    growth_state: 'fruiting',
    created_at: new Date('2026-08-15T16:00:00Z'),
    updated_at: new Date('2026-12-02T10:00:00Z'),
  },
  {
    id: 6,
    name: 'Lavendel',
    description: 'Duftender Halbstrauch, verträgt Trockenheit sehr gut.',
    image: 'https://picsum.photos/seed/plant-6-lavender/400/300',
    watering_interval_days: 10,
    last_watered: new Date('2026-11-29T13:45:00Z'),
    seeding_time: new Date('2026-04-12T10:30:00Z'),
    health: 6,
    growth_state: 'mature',
    created_at: new Date('2026-04-12T10:30:00Z'),
    updated_at: new Date('2026-11-29T13:45:00Z'),
  },
  {
    id: 7,
    name: 'Sonnenblume',
    image: 'https://picsum.photos/seed/plant-7-sunflower/400/300',
    watering_interval_days: 2,
    last_watered: new Date('2026-12-06T07:45:00Z'),
    weeks_until_harvest: 10,
    seeding_time: new Date('2026-11-25T15:00:00Z'),
    health: 9,
    growth_state: 'seedling',
    created_at: new Date('2026-11-25T15:00:00Z'),
    updated_at: new Date('2026-12-06T07:45:00Z'),
  },
  {
    id: 8,
    name: 'Rosmarin',
    description: 'Mediterranes Gewürzkraut, bevorzugt durchlässige Erde.',
    image: 'https://picsum.photos/seed/plant-8-rosemary/400/300',
    watering_interval_days: 6,
    last_watered: new Date('2026-12-02T16:00:00Z'),
    weeks_until_harvest: 2,
    seeding_time: new Date('2026-07-03T11:20:00Z'),
    health: 4,
    growth_state: 'vegetative',
    created_at: new Date('2026-07-03T11:20:00Z'),
    updated_at: new Date('2026-12-02T16:00:00Z'),
  },
  {
    id: 9,
    name: 'Koriander',
    description: 'Frisch ausgesät, benötigt feuchte Anzuchterde zum Keimen.',
    image: 'https://picsum.photos/seed/plant-9-coriander/400/300',
    watering_interval_days: 2,
    weeks_until_harvest: 7,
    seeding_time: new Date('2026-12-05T18:00:00Z'),
    health: 10,
    growth_state: 'seed',
    created_at: new Date('2026-12-05T18:00:00Z'),
    updated_at: new Date('2026-12-05T18:00:00Z'),
  },
  {
    id: 10,
    name: 'Zitronenbaum',
    description: 'Kompakter Zwerg-Zitronenbaum im Kübel.',
    image: 'https://picsum.photos/seed/plant-10-lemon/400/300',
    watering_interval_days: 5,
    last_watered: new Date('2026-12-03T10:10:00Z'),
    weeks_until_harvest: 8,
    seeding_time: new Date('2024-03-20T09:00:00Z'),
    health: 5,
    growth_state: 'flowering',
    created_at: new Date('2024-03-20T09:00:00Z'),
    updated_at: new Date('2026-12-03T10:10:00Z'),
  },
];
