import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonText } from '@ionic/angular';

import { GrowthState, type Plant } from '../../../models/plant/plant.model';
import { HealthBarComponent } from '../health-bar/health-bar.component';

@Component({
  selector: 'app-plant-card',
  templateUrl: './plant-card.component.html',
  styleUrls: ['./plant-card.component.scss'],
  imports: [IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonText, HealthBarComponent, DatePipe, RouterLink],
})
export class PlantCardComponent {
  public plant = input.required<Plant>();

  public nextWatering = computed<Date>(() => {
    const { last_watered, seeding_time, watering_interval_days } = this.plant();
    const baseDate = new Date(last_watered ?? seeding_time);
    baseDate.setDate(baseDate.getDate() + watering_interval_days);
    return baseDate;
  });

  public isWateringOverdue = computed<boolean>(() => {
    const dueDate = this.nextWatering();
    const today = new Date();
    const dueDay = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    return dueDay < todayStart;
  });

  get growthState(): string {
    return GrowthState.display(this.plant().growth_state);
  }

  constructor() {}
}
