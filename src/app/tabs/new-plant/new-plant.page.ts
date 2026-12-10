import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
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
import { GrowthState, type PlantForm } from '../../models/plant/plant.model';
import { PlantService } from '../../services/plant/plant.service';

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
  private plantService = inject(PlantService);

  public form = new FormGroup<PlantForm>({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    description: new FormControl('', {
      nonNullable: true,
    }),
    image: new FormControl('https://picsum.photos/seed/new-plant/400/300', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    watering_interval_days: new FormControl(3, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1)],
    }),
    already_exists: new FormControl(false, {
      nonNullable: true,
    }),
    health: new FormControl(10, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0), Validators.max(10)],
    }),
    seeding_time: new FormControl(new Date().toISOString(), {
      nonNullable: true,
      validators: [Validators.required],
    }),
    growth_state: new FormControl<GrowthState>('seed', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  public growthStates: GrowthState[] = ['seed', 'seedling', 'vegetative', 'flowering', 'fruiting', 'mature'];
  public GrowthState = GrowthState;

  constructor() {
    addIcons({ cameraOutline }); // ADDED
  }

  public photoError = '';

  public async onTakePhoto(): Promise<void> {
    this.photoError = '';

    try {
      const photo = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
      });

      if (photo.webPath) {
        this.form.controls.image.setValue(photo.webPath);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (!/cancel/i.test(message)) {
        this.photoError = 'Foto konnte nicht aufgenommen werden.';
      }
    }
  }

  // CHANGED: redirects to `/tabs/home` after saving
  public async onSave(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const saved = this.plantService.savePlant(Object.assign(this.form.value));
    console.log('Saved plant:', saved);

    this.navCtrl.navigateBack('/tabs/home');
  }

  // ADDED: explicit cancel navigation to `/tabs/home`
  public onCancel(): void {
    this.navCtrl.navigateBack('/tabs/home');
  }
}
