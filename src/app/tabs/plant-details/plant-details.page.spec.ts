import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { AlertController, NavController } from '@ionic/angular';
import { ok } from 'neverthrow';
import { vi } from 'vitest';

import type { Plant } from '../../models/plant/plant.model';
import { PlantService } from '../../services/plant/plant.service';

import { PlantDetailsPage } from './plant-details.page';

describe('PlantDetailsPage', () => {
  let fixture: ComponentFixture<PlantDetailsPage>;
  let component: PlantDetailsPage;
  const markPlantWatered = vi.fn();
  const getPlantById = vi.fn();
  const createAlert = vi.fn();
  const presentAlert = vi.fn();
  const navigateForward = vi.fn();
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
  const wateredPlant = { ...plant, last_watered: new Date('2026-12-10T12:00:00') };

  beforeEach(async () => {
    markPlantWatered.mockClear();
    markPlantWatered.mockResolvedValue(ok(wateredPlant));
    getPlantById.mockReset();
    getPlantById.mockResolvedValue(ok(plant));
    createAlert.mockClear();
    presentAlert.mockClear();
    createAlert.mockResolvedValue({ present: presentAlert });
    navigateForward.mockClear();
    TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '12' } } } },
        { provide: AlertController, useValue: { create: createAlert } },
        { provide: NavController, useValue: { navigateForward: navigateForward, navigateBack: vi.fn() } },
        {
          provide: PlantService,
          useValue: {
            getPlantById,
            markPlantWatered,
            deletePlant: vi.fn(),
          },
        },
      ],
    });

    fixture = TestBed.createComponent(PlantDetailsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await component.ionViewWillEnter();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('shows the selected plant details and a back button', () => {
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Test plant');
    expect(fixture.nativeElement.textContent).toContain('A plant description');
    expect(fixture.nativeElement.querySelector('ion-back-button')).toBeTruthy();
  });

  it('marks the selected plant as watered', async () => {
    fixture.nativeElement.querySelector('ion-button').click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(markPlantWatered).toHaveBeenCalledWith(plant.id);
    expect(component.plant()?.last_watered).toEqual(wateredPlant.last_watered);
  });

  it('navigates to the edit screen for the selected plant', async () => {
    await component.editPlant();

    expect(navigateForward).toHaveBeenCalledWith('/tabs/plant/12/edit');
  });

  it('reloads plant details whenever the page is entered again', async () => {
    const updatedPlant = { ...plant, name: 'Updated plant' };
    getPlantById.mockResolvedValueOnce(ok(updatedPlant));

    await component.ionViewWillEnter();
    fixture.detectChanges();

    expect(getPlantById).toHaveBeenLastCalledWith(plant.id);
    expect(component.plant()?.name).toBe('Updated plant');
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Updated plant');
  });

  it('asks for confirmation before deleting the selected plant', async () => {
    await component.confirmDelete();

    expect(createAlert).toHaveBeenCalledWith(
      expect.objectContaining({
        header: 'Pflanze löschen?',
        buttons: expect.arrayContaining([expect.objectContaining({ text: 'Löschen', role: 'destructive' })]),
      }),
    );
    expect(presentAlert).toHaveBeenCalled();
  });
});
