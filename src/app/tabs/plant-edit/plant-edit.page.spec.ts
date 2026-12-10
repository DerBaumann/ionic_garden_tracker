import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { ok } from 'neverthrow';
import { vi } from 'vitest';

import { PlantFormComponent } from '../../components/plant/plant-form/plant-form.component';
import type { Plant } from '../../models/plant/plant.model';
import { PlantService } from '../../services/plant/plant.service';

import { PlantEditPage } from './plant-edit.page';

describe('PlantEditPage', () => {
  let fixture: ComponentFixture<PlantEditPage>;
  let component: PlantEditPage;
  const updatedPlant: Plant = {
    id: 12,
    name: 'Updated plant',
    image: 'plant.jpg',
    watering_interval_days: 5,
    last_watered: new Date('2026-12-10T00:00:00.000Z'),
    seeding_time: new Date('2026-11-01T00:00:00.000Z'),
    health: 8,
    growth_state: 'vegetative',
    created_at: new Date('2026-11-01T00:00:00.000Z'),
    updated_at: new Date('2026-12-10T00:00:00.000Z'),
  };
  const updatePlant = vi.fn();
  const navigateBack = vi.fn();

  beforeEach(async () => {
    updatePlant.mockReset();
    updatePlant.mockResolvedValue(ok(updatedPlant));
    navigateBack.mockReset();
    TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '12' } } } },
        {
          provide: PlantService,
          useValue: {
            getPlantById: () => Promise.resolve(ok(updatedPlant)),
            updatePlant,
          },
        },
        { provide: NavController, useValue: { navigateBack } },
      ],
    });

    fixture = TestBed.createComponent(PlantEditPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('loads the plant and shows the shared form prefilled', () => {
    expect(component.plant()?.id).toBe(updatedPlant.id);
    const formComponent = fixture.debugElement.query(By.directive(PlantFormComponent))
      .componentInstance as PlantFormComponent;
    expect(formComponent.form.controls.name.value).toBe('Updated plant');
  });

  it('updates the plant and returns to the details page', async () => {
    const formComponent = fixture.debugElement.query(By.directive(PlantFormComponent))
      .componentInstance as PlantFormComponent;
    formComponent.form.patchValue({ name: 'Changed name' });
    formComponent.onSubmit();
    await fixture.whenStable();

    expect(updatePlant).toHaveBeenCalledWith(updatedPlant.id, expect.objectContaining({ name: 'Changed name' }));
    expect(navigateBack).toHaveBeenCalledWith(`/tabs/plant/${updatedPlant.id}`);
  });
});
