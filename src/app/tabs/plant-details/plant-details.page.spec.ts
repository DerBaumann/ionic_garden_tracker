import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { ok } from 'neverthrow';

import type { Plant } from '../../models/plant/plant.model';
import { PlantService } from '../../services/plant/plant.service';

import { PlantDetailsPage } from './plant-details.page';

describe('PlantDetailsPage', () => {
  let fixture: ComponentFixture<PlantDetailsPage>;
  const plant: Plant = {
    id: 12,
    name: 'Test plant',
    description: 'A plant description',
    image: '/plant.jpg',
    watering_interval_days: 5,
    last_watered: new Date('2026-12-01T12:00:00'),
    seeding_time: new Date('2026-11-01T12:00:00'),
    health: 8,
    growth_state: 'vegetative',
    created_at: new Date('2026-11-01T12:00:00'),
    updated_at: new Date('2026-11-01T12:00:00'),
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '12' } } } },
        { provide: PlantService, useValue: { getPlantById: () => Promise.resolve(ok(plant)) } },
      ],
    });

    fixture = TestBed.createComponent(PlantDetailsPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('shows the selected plant details and a back button', () => {
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Test plant');
    expect(fixture.nativeElement.textContent).toContain('A plant description');
    expect(fixture.nativeElement.querySelector('ion-back-button')).toBeTruthy();
  });
});
