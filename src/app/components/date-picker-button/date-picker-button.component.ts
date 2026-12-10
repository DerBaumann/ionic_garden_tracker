import { Component, input } from '@angular/core';
import type { FormControl } from '@angular/forms';
import { IonDatetime, IonDatetimeButton, IonItem, IonLabel, IonModal } from '@ionic/angular';

@Component({
  selector: 'app-date-picker-button',
  templateUrl: './date-picker-button.component.html',
  standalone: true,
  imports: [IonDatetime, IonDatetimeButton, IonItem, IonLabel, IonModal],
})
export class DatePickerButtonComponent {
  public control = input.required<FormControl<string>>();
  public datetimeId = input.required<string>();
  public label = input.required<string>();
  public optional = input(false);
  public min = input<string>();

  public onDateChange(value: string | string[] | null | undefined): void {
    this.control().setValue(typeof value === 'string' ? value : '');
  }
}
