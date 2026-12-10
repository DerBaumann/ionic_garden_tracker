import { Component, inject, signal } from '@angular/core';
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
  IonSpinner,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cameraOutline } from 'ionicons/icons'; // ADDED: camera icon

import { HealthBarComponent } from '../../components/plant/health-bar/health-bar.component';
import { type CreatePlant, GrowthState } from '../../models/plant/plant.model';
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
    IonSpinner,
  ],
})
export class NewPlantPage {
  private navCtrl = inject(NavController);
  private plantService = inject(PlantService);

  public form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    description: new FormControl('', {
      nonNullable: true,
    }),
    image: new FormControl('', {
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

  public photoError = signal('');
  public saveError = signal('');
  public isSaving = signal(false);
  public photoPreview = signal<string>(this.form.controls.image.value);

  public async onTakePhoto(): Promise<void> {
    this.photoError.set('');

    try {
      const photo = await Camera.getPhoto({
        quality: 75,
        width: 1200,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt,
      });

      console.log('Got photo', photo.dataUrl);
      if (photo.dataUrl) {
        console.log('Setting form image');
        this.form.controls.image.setValue(photo.dataUrl);
        this.photoPreview.set(photo.dataUrl);
        console.log('Form controls image is:', this.form.controls.image.value);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(message);
      if (!/cancel/i.test(message)) {
        this.photoError.set('Foto konnte nicht aufgenommen werden.');
      }
    }
  }

  // CHANGED: redirects to `/tabs/home` after saving
  public async onSave(): Promise<void> {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.saveError.set('');
    this.isSaving.set(true);

    const rawForm = this.form.getRawValue();

    const payload: CreatePlant = {
      name: rawForm.name.trim(),
      description: rawForm.description.trim(),
      image: rawForm.image,
      watering_interval_days: rawForm.watering_interval_days,
      health: rawForm.already_exists ? rawForm.health : 10,
      seeding_time: (rawForm.already_exists ? new Date(rawForm.seeding_time) : new Date())
        .toISOString()
        .split('T')[0] as unknown as Date,
      growth_state: rawForm.already_exists ? rawForm.growth_state : 'seed',
    };

    const result = await this.plantService.savePlant(payload);
    this.isSaving.set(false);

    result.match(
      (plant) => {
        console.log('Saved plant:', plant);
        this.navCtrl.navigateBack('/tabs/home');
      },
      (error) => {
        console.error('Failed to save plant:', error.message);
        this.saveError.set('Pflanze konnte nicht gespeichert werden!');
      },
    );
  }

  // ADDED: explicit cancel navigation to `/tabs/home`
  public onCancel(): void {
    this.navCtrl.navigateBack('/tabs/home');
  }
}
