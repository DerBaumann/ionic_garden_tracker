import { Component, input, output } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { heart, heartHalf, heartOutline, skull } from 'ionicons/icons';

@Component({
  selector: 'app-health-bar',
  templateUrl: './health-bar.component.html',
  styleUrls: ['./health-bar.component.scss'],
  imports: [IonIcon],
})
export class HealthBarComponent {
  public health = input(0);
  public interactive = input(false);
  public healthChange = output<number>();

  constructor() {
    addIcons({ heart, heartHalf, heartOutline, skull });
  }

  get hearts(): string[] {
    const hp = Math.max(0, Math.min(10, Math.round(this.health())));
    if (hp === 0) return Array(5).fill('skull');

    return Array.from({ length: 5 }, (_, i) => {
      const val = hp - i * 2;
      return val >= 2 ? 'heart' : val === 1 ? 'heart-half' : 'heart-outline';
    });
  }

  public onHeartClick(event: MouseEvent, index: number): void {
    if (!this.interactive()) return;

    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const isLeftHalf = event.clientX - rect.left < rect.width / 2;

    const newValue = index * 2 + (isLeftHalf ? 1 : 2);
    // Clicking the current score again toggles health to 0 (dead)
    this.healthChange.emit(newValue === this.health() ? 0 : newValue);
  }
}
