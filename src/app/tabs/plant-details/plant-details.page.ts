import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal, type OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { HealthBarComponent } from '../../components/plant/health-bar/health-bar.component';
import { GrowthState, type Plant } from '../../models/plant/plant.model';
import { PlantService } from '../../services/plant/plant.service';

@Component({
  selector: 'app-plant-details',
  templateUrl: './plant-details.page.html',
  styleUrls: ['./plant-details.page.scss'],
  imports: [
    DatePipe,
    HealthBarComponent,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonSpinner,
    IonText,
    IonTitle,
    IonToolbar,
  ],
})
export class PlantDetailsPage implements OnInit {
  private route = inject(ActivatedRoute);
  private plantService = inject(PlantService);

  public plant = signal<Plant | null>(null);
  public isLoading = signal(true);
  public loadError = signal('');
  public wateringError = signal('');
  public isMarkingWatered = signal(false);

  public nextWatering = computed<Date | null>(() => {
    const plant = this.plant();
    if (!plant) {
      return null;
    }

    const baseDate = new Date(plant.last_watered ?? plant.seeding_time);
    baseDate.setDate(baseDate.getDate() + plant.watering_interval_days);
    return baseDate;
  });

  public growthState = computed(() => {
    const plant = this.plant();
    return plant ? GrowthState.display(plant.growth_state) : '';
  });

  public async markWatered(): Promise<void> {
    const plant = this.plant();
    if (!plant || this.isMarkingWatered()) {
      return;
    }

    this.wateringError.set('');
    this.isMarkingWatered.set(true);
    const result = await this.plantService.markPlantWatered(plant.id);
    this.isMarkingWatered.set(false);
    result.match(this.plant.set, (error) => {
      console.error('Failed to mark plant as watered:', error.message);
      this.wateringError.set('Bewässerung konnte nicht gespeichert werden.');
    });
  }

  public async ngOnInit(): Promise<void> {
    const rawId = this.route.snapshot.paramMap.get('id');
    const id = Number(rawId);
    if (!rawId || !Number.isSafeInteger(id) || id < 1) {
      this.loadError.set('Ungültige Pflanzen-ID.');
      this.isLoading.set(false);
      return;
    }

    const result = await this.plantService.getPlantById(id);
    this.isLoading.set(false);
    result.match(this.plant.set, (error) => {
      console.error('Failed to load plant details:', error.message);
      this.loadError.set('Pflanzendetails konnten nicht geladen werden.');
    });
  }
}
