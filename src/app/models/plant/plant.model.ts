export type GrowthState = 'seedling' | 'germinating' | 'vegetative' | 'flower' | 'fruit';

export type Plant = {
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
