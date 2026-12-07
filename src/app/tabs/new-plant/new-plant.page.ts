import { Component } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/angular';

@Component({
  selector: 'app-new-plant',
  templateUrl: './new-plant.page.html',
  styleUrls: ['./new-plant.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent],
})
export class NewPlantPage {
  constructor() {}
}
