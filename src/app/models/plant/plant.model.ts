import type { FormControl } from "@angular/forms";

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

export interface PlantForm {
  name: FormControl<string>;
  description: FormControl<string>;
  image: FormControl<string>;
  watering_interval_days: FormControl<number>;
  already_exists: FormControl<boolean>; // Controls conditional visibility of existing-plant fields
  health: FormControl<number>;
  seeding_time: FormControl<string>;
  growth_state: FormControl<GrowthState>;
}

