import { Component, inject, signal, viewChild } from '@angular/core';
import { IonButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar, NavController } from '@ionic/angular';

import {
  createPlantFromFormValue,
  PlantFormComponent,
  type PlantFormValue,
} from '../../components/plant/plant-form/plant-form.component';
import { PlantService } from '../../services/plant/plant.service';

@Component({
  selector: 'app-new-plant',
  templateUrl: './new-plant.page.html',
  styleUrls: ['./new-plant.page.scss'],
  standalone: true,
  imports: [IonHeader, IonToolbar, IonButtons, IonTitle, IonContent, IonButton, PlantFormComponent],
})
export class NewPlantPage {
  private navCtrl = inject(NavController);
  private plantService = inject(PlantService);
  private plantForm = viewChild(PlantFormComponent);

  public saveError = signal('');
  public isSaving = signal(false);

  // CHANGED: redirects to `/tabs/home` after saving
  public async onSave(rawForm: PlantFormValue): Promise<void> {
    if (this.isSaving()) {
      return;
    }

    this.saveError.set('');
    this.isSaving.set(true);

    const payload = createPlantFromFormValue(rawForm);

    const result = await this.plantService.savePlant(payload);
    this.isSaving.set(false);

    result.match(
      (plant) => {
        console.log('Saved plant:', plant);
        this.plantForm()?.reset();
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
    this.plantForm()?.reset();
    this.navCtrl.navigateBack('/tabs/home');
  }
}
