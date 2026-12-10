import { Component, inject, type OnInit } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonText } from '@ionic/angular';

import { PlantCardComponent } from '../../components/plant/plant-card/plant-card.component';
import type { Plant } from '../../models/plant/plant.model';
import { PlantService } from '../../services/plant/plant.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, PlantCardComponent, IonText],
})
export class HomePage implements OnInit {
  public plantService = inject(PlantService);

  get plants(): Plant[] {
    return this.plantService.plants();
  }

  constructor() {}

  async ngOnInit(): Promise<void> {
    await this.plantService.loadSaved();
  }
}
