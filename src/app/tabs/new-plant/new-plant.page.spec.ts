import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { err } from 'neverthrow';
import { beforeEach, describe, expect, it, vi } from 'vitest';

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
    component.form.patchValue({ name: 'Tomato', image: 'tomato.jpg' });

    await component.onSave();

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
    component.form.patchValue({
      name: 'Tomato',
      image: 'tomato.jpg',
      already_exists: true,
      last_watered: lastWatered,
      weeks_until_harvest: 6,
    });

    await component.onSave();

    expect(savePlant).toHaveBeenCalledWith(
      expect.objectContaining({
        last_watered: new Date(lastWatered),
        weeks_until_harvest: 6,
      }),
    );
  });

  it('leaves last_watered unset when an existing plant has no date selected', async () => {
    component.form.patchValue({
      name: 'Tomato',
      image: 'tomato.jpg',
      already_exists: true,
    });

    await component.onSave();

    expect(savePlant).toHaveBeenCalledWith(
      expect.objectContaining({
        last_watered: undefined,
      }),
    );
  });
});
