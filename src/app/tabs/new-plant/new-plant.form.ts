import { FormControl, FormGroup, Validators } from '@angular/forms';

import type { GrowthState, Plant } from '../../models/plant/plant.model';

export interface PlantFormSchema {
  name: FormControl<string>;
  description: FormControl<string>;
  image: FormControl<string>;
  watering_interval_days: FormControl<number>;
  already_exists: FormControl<boolean>; // Controls conditional visibility of existing-plant fields
  health: FormControl<number>;
  seeding_time: FormControl<string>;
  growth_state: FormControl<GrowthState>;
}

// Factory function to instantiate the form with defaults & validators
export function createPlantForm(): FormGroup<PlantFormSchema> {
  return new FormGroup<PlantFormSchema>({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    description: new FormControl('', {
      nonNullable: true,
    }),
    image: new FormControl('https://picsum.photos/seed/new-plant/400/300', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    watering_interval_days: new FormControl(3, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1)],
    }),
    already_exists: new FormControl(false, {
      nonNullable: true,
    }),
    health: new FormControl(10, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0), Validators.max(10)],
    }),
    seeding_time: new FormControl(new Date().toISOString(), {
      nonNullable: true,
      validators: [Validators.required],
    }),
    growth_state: new FormControl<GrowthState>('seed', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });
}

// Maps form values into a complete Plant object (resets conditional fields if freshly seeded)
export function mapFormToPlant(form: FormGroup<PlantFormSchema>, id: number): Plant {
  const raw = form.getRawValue();
  const now = new Date();

  return {
    id,
    name: raw.name.trim(),
    description: raw.description.trim() || undefined,
    image: raw.image,
    watering_interval_days: Number(raw.watering_interval_days),
    seeding_time: raw.already_exists ? new Date(raw.seeding_time) : now,
    health: raw.already_exists ? Number(raw.health) : 10,
    growth_state: raw.already_exists ? raw.growth_state : 'seed',
    created_at: now,
    updated_at: now,
  };
}
