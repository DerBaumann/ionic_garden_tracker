import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import type { Plant } from '../../../models/plant/plant.model';

import { PlantCardComponent } from './plant-card.component';

describe('PlantCardComponent', () => {
  let component: PlantCardComponent;
  let fixture: ComponentFixture<PlantCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(PlantCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('plant', {
      id: 1,
      name: 'Test plant',
      image: '',
      watering_interval_days: 1,
      last_watered: new Date(),
      seeding_time: new Date(),
      health: 5,
      growth_state: 'seed',
      created_at: new Date(),
      updated_at: new Date(),
    } satisfies Plant);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links to the plant details page', () => {
    expect(fixture.nativeElement.querySelector('.plant-card-link').getAttribute('href')).toBe('/tabs/plant/1');
  });

  it('displays the last watering date when set', () => {
    const lastWatered = new Date(2026, 11, 1, 12);
    fixture.componentRef.setInput('plant', {
      ...component.plant(),
      last_watered: lastWatered,
    });

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.last-watering-info').textContent).toContain('01.12.2026');
  });

  it('marks watering as overdue when the due date is before today', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 2);
    fixture.componentRef.setInput('plant', {
      ...component.plant(),
      last_watered: yesterday,
    });

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.watering-info').classList.contains('overdue')).toBe(true);
  });

  it('does not mark watering as overdue when it is due today', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    fixture.componentRef.setInput('plant', {
      ...component.plant(),
      last_watered: yesterday,
    });

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.watering-info').classList.contains('overdue')).toBe(false);
  });
});
