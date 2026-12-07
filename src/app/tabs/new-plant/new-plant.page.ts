import { Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonCheckbox, // ADDED: for `already_exists`
  IonContent,
  IonDatetime,
  IonDatetimeButton,
  IonHeader,
  IonIcon, // ADDED: for camera button icon
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cameraOutline } from 'ionicons/icons'; // ADDED: camera icon

import { HealthBarComponent } from '../../components/plant/health-bar/health-bar.component';
import { GrowthState } from '../../models/plant/plant.model';

import { createPlantForm, mapFormToPlant } from './new-plant.form';

@Component({
  selector: 'app-new-plant',
  templateUrl: './new-plant.page.html',
  styleUrls: ['./new-plant.page.scss'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonCheckbox, // ADDED
    IonSelect,
    IonSelectOption,
    IonDatetimeButton,
    IonModal,
    IonDatetime,
    IonButton,
    IonIcon, // ADDED
    HealthBarComponent,
  ],
})
export class NewPlantPage {
  private navCtrl = inject(NavController);

  public form = createPlantForm();
  public GrowthState = GrowthState;
  public growthStates: GrowthState[] = ['seed', 'seedling', 'vegetative', 'flowering', 'fruiting', 'mature'];

  constructor() {
    addIcons({ cameraOutline }); // ADDED
  }

  // ADDED: placeholder handler for camera capture
  public onTakePhoto(): void {
    // TODO: Integrate Capacitor Camera plugin
    console.log('Camera button clicked');
  }

  // CHANGED: redirects to `/tabs/home` after saving
  public onSave(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const newPlant = mapFormToPlant(this.form, Date.now());
    // TODO: Pass `newPlant` to your PlantService
    console.log('Saved plant:', newPlant);

    this.navCtrl.navigateBack('/tabs/home');
  }

  // ADDED: explicit cancel navigation to `/tabs/home`
  public onCancel(): void {
    this.navCtrl.navigateBack('/tabs/home');
  }
}
