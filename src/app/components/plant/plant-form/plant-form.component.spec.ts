import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import type { Plant } from '../../../models/plant/plant.model';

import { PlantFormComponent } from './plant-form.component';

describe('PlantFormComponent', () => {
  let component: PlantFormComponent;
  let fixture: ComponentFixture<PlantFormComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PlantFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('emits form values when a valid form is submitted', () => {
    const submitted = vi.fn();
    component.submitted.subscribe(submitted);
    component.form.patchValue({ name: 'Tomato', image: 'tomato.jpg' });

    component.onSubmit();

    expect(submitted).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Tomato', image: 'tomato.jpg', weeks_until_harvest: null }),
    );
  });

  it('does not submit an invalid form', () => {
    const submitted = vi.fn();
    component.submitted.subscribe(submitted);

    component.onSubmit();

    expect(submitted).not.toHaveBeenCalled();
    expect(component.form.controls.name.touched).toBe(true);
  });

  it('rejects a last-watering date earlier than the seeding date', () => {
    const submitted = vi.fn();
    component.submitted.subscribe(submitted);
    component.form.patchValue({
      name: 'Tomato',
      image: 'tomato.jpg',
      already_exists: true,
      seeding_time: '2026-12-10',
      last_watered: '2026-12-09',
    });
    fixture.detectChanges();

    component.onSubmit();

    expect(component.form.hasError('lastWateredBeforeSeeding')).toBe(true);
    expect(submitted).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('darf nicht vor der Aussaat liegen');
  });

  it('allows the last-watering date to match the seeding date', () => {
    component.form.patchValue({
      name: 'Tomato',
      image: 'tomato.jpg',
      already_exists: true,
      seeding_time: '2026-12-10T12:00:00.000Z',
      last_watered: '2026-12-10',
    });

    expect(component.form.valid).toBe(true);
  });

  it('prefills the form when a plant is provided for editing', async () => {
    const plant: Plant = {
      id: 2,
      name: 'Tomato',
      description: 'Red tomato',
      image: 'tomato.jpg',
      watering_interval_days: 4,
      last_watered: new Date('2026-12-10T00:00:00.000Z'),
      weeks_until_harvest: 6,
      seeding_time: new Date('2026-11-01T00:00:00.000Z'),
      health: 8,
      growth_state: 'flowering',
      created_at: new Date('2026-11-01T00:00:00.000Z'),
      updated_at: new Date('2026-12-10T00:00:00.000Z'),
    };
    fixture.componentRef.setInput('plant', plant);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.form.getRawValue()).toMatchObject({
      name: 'Tomato',
      description: 'Red tomato',
      image: 'tomato.jpg',
      already_exists: true,
      last_watered: '2026-12-10',
      weeks_until_harvest: 6,
      seeding_time: '2026-11-01',
      health: 8,
      growth_state: 'flowering',
    });
    expect(component.photoPreview()).toBe('tomato.jpg');
  });
});
