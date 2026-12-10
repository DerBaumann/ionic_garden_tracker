import { Component, inject, signal } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonItem,
  IonList,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { isAppTheme, ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonSelect,
    IonSelectOption,
    IonNote,
    IonText,
  ],
})
export class SettingsPage {
  public readonly themeService = inject(ThemeService);
  public readonly isSaving = signal(false);
  public readonly saveError = signal('');

  public async updateTheme(value: unknown): Promise<void> {
    if (!isAppTheme(value)) {
      console.error('Received an unsupported theme value from the settings selector.');
      this.saveError.set('Die Darstellung konnte nicht geändert werden.');
      return;
    }

    this.saveError.set('');
    this.isSaving.set(true);
    try {
      await this.themeService.setTheme(value);
    } catch (error) {
      console.error('Failed to save theme preference:', error);
      this.saveError.set('Die Darstellung konnte nicht gespeichert werden.');
    } finally {
      this.isSaving.set(false);
    }
  }
}
