export type GrowthState = 'seed' | 'seedling' | 'vegetative' | 'flowering' | 'fruiting' | 'mature';

export const GrowthState = {
  display: (g: GrowthState): string => {
    switch (g) {
      case 'seed':
        return 'Samen';
      case 'seedling':
        return 'Keimling';
      case 'vegetative':
        return 'Vegetativ';
      case 'flowering':
        return 'Blüte';
      case 'fruiting':
        return 'Fruchtet';
      case 'mature':
        return 'Reif';
    }
  },
};

export type Plant = {
  id: number;
  name: string;
  description?: string;
  image: string;
  watering_interval_days: number;
  last_watered?: Date;
  weeks_until_harvest?: number;
  seeding_time: Date; // alter kann daraus berechnet werden
  health: number; // 0 - 10
  growth_state: GrowthState;
  created_at: Date;
  updated_at: Date;
};

export type CreatePlant = Omit<Plant, 'id' | 'created_at' | 'updated_at'>;
