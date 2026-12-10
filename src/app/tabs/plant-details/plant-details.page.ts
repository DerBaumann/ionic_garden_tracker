import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  AlertController,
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
  NavController,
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
export class PlantDetailsPage {
  private route = inject(ActivatedRoute);
  private plantService = inject(PlantService);
  private alertController = inject(AlertController);
  private navController = inject(NavController);

  public plant = signal<Plant | null>(null);
  public isLoading = signal(true);
  public loadError = signal('');
  public wateringError = signal('');
  public isMarkingWatered = signal(false);
  public isDeleting = signal(false);
  public deleteError = signal('');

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

  public async editPlant(): Promise<void> {
    const plant = this.plant();
    if (plant) {
      await this.navController.navigateForward(`/tabs/plant/${plant.id}/edit`);
    }
  }

  public async confirmDelete(): Promise<void> {
    const plant = this.plant();
    if (!plant || this.isDeleting()) {
      return;
    }

    const alert = await this.alertController.create({
      header: 'Pflanze löschen?',
      message: `Möchtest du „${plant.name}“ wirklich löschen?`,
      buttons: [
        { text: 'Abbrechen', role: 'cancel' },
        { text: 'Löschen', role: 'destructive', handler: () => this.deletePlant(plant.id) },
      ],
    });
    await alert.present();
  }

  private async deletePlant(id: number): Promise<void> {
    if (this.isDeleting()) {
      return;
    }

    this.deleteError.set('');
    this.isDeleting.set(true);
    const result = await this.plantService.deletePlant(id);
    this.isDeleting.set(false);
    result.match(
      () => this.navController.navigateBack('/tabs/home'),
      (error) => {
        console.error('Failed to delete plant:', error.message);
        this.deleteError.set('Pflanze konnte nicht gelöscht werden.');
      },
    );
  }

  public async ionViewWillEnter(): Promise<void> {
    this.isLoading.set(true);
    this.loadError.set('');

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
