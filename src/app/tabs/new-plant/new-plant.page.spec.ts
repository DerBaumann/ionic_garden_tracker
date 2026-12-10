import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { err } from 'neverthrow';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { PlantFormValue } from '../../components/plant/plant-form/plant-form.component';
import { PlantService } from '../../services/plant/plant.service';

import { NewPlantPage } from './new-plant.page';

describe('NewPlantPage', () => {
  let component: NewPlantPage;
  let fixture: ComponentFixture<NewPlantPage>;
  const savePlant = vi.fn().mockResolvedValue(err(new Error('Test save failure')));

  beforeEach(() => {
    savePlant.mockClear();
    savePlant.mockResolvedValue(err(new Error('Test save failure')));
    TestBed.configureTestingModule({
      providers: [{ provide: PlantService, useValue: { savePlant } }],
    });
    fixture = TestBed.createComponent(NewPlantPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sets last_watered to now for a new plant and leaves harvest weeks optional', async () => {
    const now = new Date('2026-12-10T12:00:00.000Z');
    vi.useFakeTimers();
    vi.setSystemTime(now);

    await component.onSave({
      name: 'Tomato',
      description: '',
      image: 'tomato.jpg',
      watering_interval_days: 3,
      already_exists: false,
      last_watered: '',
      weeks_until_harvest: null,
      health: 10,
      seeding_time: now.toISOString(),
      growth_state: 'seed',
    });

    expect(savePlant).toHaveBeenCalledWith(
      expect.objectContaining({
        last_watered: now,
        weeks_until_harvest: undefined,
      }),
    );
    vi.useRealTimers();
  });

  it('uses the optional last-watered date and harvest weeks for an existing plant', async () => {
    const lastWatered = '2026-12-01';
    const formValue: PlantFormValue = {
      name: 'Tomato',
      description: '',
      image: 'tomato.jpg',
      watering_interval_days: 3,
      already_exists: true,
      last_watered: lastWatered,
      weeks_until_harvest: 6,
      health: 10,
      seeding_time: '2026-11-01T00:00:00.000Z',
      growth_state: 'seed',
    };

    await component.onSave(formValue);

    expect(savePlant).toHaveBeenCalledWith(
      expect.objectContaining({
        last_watered: new Date(lastWatered),
        weeks_until_harvest: 6,
      }),
    );
  });

  it('leaves last_watered unset when an existing plant has no date selected', async () => {
    const formValue: PlantFormValue = {
      name: 'Tomato',
      description: '',
      image: 'tomato.jpg',
      watering_interval_days: 3,
      already_exists: true,
      last_watered: '',
      weeks_until_harvest: null,
      health: 10,
      seeding_time: '2026-11-01T00:00:00.000Z',
      growth_state: 'seed',
    };

    await component.onSave(formValue);

    expect(savePlant).toHaveBeenCalledWith(
      expect.objectContaining({
        last_watered: undefined,
      }),
    );
  });
});
