import { Component, inject, signal, type OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonText,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';

import {
  createPlantFromFormValue,
  PlantFormComponent,
  type PlantFormValue,
} from '../../components/plant/plant-form/plant-form.component';
import type { Plant } from '../../models/plant/plant.model';
import { PlantService } from '../../services/plant/plant.service';

@Component({
  selector: 'app-plant-edit',
  templateUrl: './plant-edit.page.html',
  styleUrls: ['./plant-edit.page.scss'],
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonText, IonTitle, IonToolbar, PlantFormComponent],
})
export class PlantEditPage implements OnInit {
  private route = inject(ActivatedRoute);
  private plantService = inject(PlantService);
  private navController = inject(NavController);

  public plant = signal<Plant | null>(null);
  public isLoading = signal(true);
  public isSaving = signal(false);
  public loadError = signal('');
  public saveError = signal('');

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
      console.error('Failed to load plant for editing:', error.message);
      this.loadError.set('Pflanze konnte nicht geladen werden.');
    });
  }

  public async savePlant(value: PlantFormValue): Promise<void> {
    const plant = this.plant();
    if (!plant || this.isSaving()) {
      return;
    }

    this.saveError.set('');
    this.isSaving.set(true);
    const result = await this.plantService.updatePlant(plant.id, createPlantFromFormValue(value));
    this.isSaving.set(false);
    result.match(
      (updatedPlant) => {
        this.plant.set(updatedPlant);
        this.navController.navigateBack(`/tabs/plant/${updatedPlant.id}`);
      },
      (error) => {
        console.error('Failed to update plant:', error.message);
        this.saveError.set('Änderungen konnten nicht gespeichert werden.');
      },
    );
  }

  public cancel(): void {
    const plant = this.plant();
    this.navController.navigateBack(plant ? `/tabs/plant/${plant.id}` : '/tabs/home');
  }
}
