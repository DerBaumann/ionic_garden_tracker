import { Component, effect, input, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type { ValidatorFn } from '@angular/forms';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import {
  IonButton,
  IonCheckbox,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cameraOutline } from 'ionicons/icons';

import {
  type CreatePlant,
  type GrowthState,
  GrowthState as GrowthStateDisplay,
  type Plant,
} from '../../../models/plant/plant.model';
import { DatePickerButtonComponent } from '../../date-picker-button/date-picker-button.component';
import { HealthBarComponent } from '../health-bar/health-bar.component';

const validateLastWateredAfterSeeding: ValidatorFn = (form) => {
  const alreadyExists = form.get('already_exists')?.value;
  const lastWatered = form.get('last_watered')?.value;
  const seedingTime = form.get('seeding_time')?.value;
  if (
    alreadyExists !== true ||
    typeof lastWatered !== 'string' ||
    !lastWatered ||
    typeof seedingTime !== 'string' ||
    !seedingTime
  ) {
    return null;
  }

  return lastWatered.slice(0, 10) < seedingTime.slice(0, 10) ? { lastWateredBeforeSeeding: true } : null;
};

export type PlantFormValue = {
  name: string;
  description: string;
  image: string;
  watering_interval_days: number;
  already_exists: boolean;
  last_watered: string;
  weeks_until_harvest: number | null;
  health: number;
  seeding_time: string;
  growth_state: GrowthState;
};

export const createPlantFromFormValue = (value: PlantFormValue): CreatePlant => {
  let lastWatered: Date | undefined;
  if (value.already_exists) {
    if (value.last_watered) {
      lastWatered = new Date(value.last_watered);
    }
  } else {
    lastWatered = new Date();
  }

  return {
    name: value.name.trim(),
    description: value.description.trim(),
    image: value.image,
    watering_interval_days: value.watering_interval_days,
    last_watered: lastWatered,
    weeks_until_harvest: value.weeks_until_harvest ?? undefined,
    health: value.already_exists ? value.health : 10,
    seeding_time: (value.already_exists ? new Date(value.seeding_time) : new Date())
      .toISOString()
      .split('T')[0] as unknown as Date,
    growth_state: value.already_exists ? value.growth_state : 'seed',
  };
};

@Component({
  selector: 'app-plant-form',
  templateUrl: './plant-form.component.html',
  styleUrls: ['./plant-form.component.scss'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonCheckbox,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonIcon,
    IonSpinner,
    HealthBarComponent,
    DatePickerButtonComponent,
  ],
})
export class PlantFormComponent {
  public plant = input<Plant>();
  public isSaving = input(false);
  public isEdit = input(false);
  public submitted = output<PlantFormValue>();
  public cancelled = output<void>();

  public form = new FormGroup(
    {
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
      last_watered: new FormControl('', {
        nonNullable: true,
      }),
      weeks_until_harvest: new FormControl<number | null>(null, {
        validators: [Validators.min(0), Validators.pattern(/^\d+$/)],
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
    },
    { validators: validateLastWateredAfterSeeding },
  );

  public growthStates: GrowthState[] = ['seed', 'seedling', 'vegetative', 'flowering', 'fruiting', 'mature'];
  public GrowthState = GrowthStateDisplay;
  public photoError = signal('');
  public photoPreview = signal('');

  constructor() {
    addIcons({ cameraOutline });
    effect(() => {
      const plant = this.plant();
      if (!plant) {
        return;
      }

      this.form.patchValue({
        name: plant.name,
        description: plant.description ?? '',
        image: plant.image,
        watering_interval_days: plant.watering_interval_days,
        already_exists: true,
        last_watered: plant.last_watered?.toISOString().slice(0, 10) ?? '',
        weeks_until_harvest: plant.weeks_until_harvest ?? null,
        health: plant.health,
        seeding_time: plant.seeding_time.toISOString().slice(0, 10),
        growth_state: plant.growth_state,
      });
      this.photoPreview.set(plant.image);
    });
  }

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

      if (photo.dataUrl) {
        this.form.controls.image.setValue(photo.dataUrl);
        this.photoPreview.set(photo.dataUrl);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(message);
      if (!/cancel/i.test(message)) {
        this.photoError.set('Foto konnte nicht aufgenommen werden.');
      }
    }
  }

  public onSubmit(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitted.emit(this.form.getRawValue());
  }

  public reset(): void {
    this.form.reset();
    this.photoPreview.set('');
    this.photoError.set('');
  }

  public onCancel(): void {
    this.cancelled.emit();
  }
}
