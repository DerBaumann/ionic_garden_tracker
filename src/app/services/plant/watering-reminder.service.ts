import { Service } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications';

import type { Plant } from '../../models/plant/plant.model';

const REMINDER_TYPE = 'watering-reminder';
const FIRST_NOTIFICATION_ID = 1_000_000_000;
const SCHEDULE_HORIZON_DAYS = 30;
const REMINDER_HOUR = 9;

@Service()
export class WateringReminderService {
  private syncRequest: Promise<void> = Promise.resolve();

  public synchronize(plants: Plant[]): Promise<void> {
    const request = this.syncRequest.catch(() => undefined).then(() => this.synchronizeNow(plants));
    this.syncRequest = request;
    return request;
  }

  private async synchronizeNow(plants: Plant[]): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    await this.cancelPreviousReminders();

    if (plants.length === 0) {
      return;
    }

    let permission = await LocalNotifications.checkPermissions();
    if (permission.display === 'prompt' || permission.display === 'prompt-with-rationale') {
      permission = await LocalNotifications.requestPermissions();
    }

    if (permission.display !== 'granted') {
      console.warn('Watering reminders are disabled because notification permission was not granted.');
      return;
    }

    const notifications = this.createNotifications(plants);
    if (notifications.length > 0) {
      await LocalNotifications.schedule({ notifications });
    }
  }

  private async cancelPreviousReminders(): Promise<void> {
    const pending = await LocalNotifications.getPending();
    const pendingReminders = pending.notifications.filter((notification) => this.isWateringReminder(notification));
    if (pendingReminders.length > 0) {
      await LocalNotifications.cancel({ notifications: pendingReminders.map(({ id }) => ({ id })) });
    }

    const delivered = await LocalNotifications.getDeliveredNotifications();
    const deliveredReminders = delivered.notifications.filter((notification) => this.isWateringReminder(notification));
    if (deliveredReminders.length > 0) {
      await LocalNotifications.removeDeliveredNotifications({ notifications: deliveredReminders });
    }
  }

  private createNotifications(plants: Plant[]): LocalNotificationSchema[] {
    const now = new Date();
    let notificationId = FIRST_NOTIFICATION_ID;

    return plants.flatMap((plant) => {
      const firstDueDate = this.firstDueDate(plant, now);
      if (!firstDueDate) {
        return [];
      }

      return Array.from({ length: SCHEDULE_HORIZON_DAYS }, (_, day) => {
        const scheduledAt = new Date(firstDueDate);
        scheduledAt.setDate(scheduledAt.getDate() + day);
        return {
          id: notificationId++,
          title: `Zeit zum Gießen: ${plant.name}`,
          body: 'Diese Pflanze braucht heute Wasser.',
          schedule: { at: scheduledAt },
          extra: { type: REMINDER_TYPE, plantId: plant.id },
          isExactNotification: false,
          allowWhileIdle: true,
        };
      });
    });
  }

  private firstDueDate(plant: Plant, now: Date): Date | undefined {
    if (!Number.isSafeInteger(plant.watering_interval_days) || plant.watering_interval_days < 1) {
      console.error(`Cannot schedule a watering reminder for plant ${plant.id}: invalid watering interval.`);
      return undefined;
    }

    const dueDate = new Date(plant.last_watered ?? plant.seeding_time);
    dueDate.setDate(dueDate.getDate() + plant.watering_interval_days);
    dueDate.setHours(REMINDER_HOUR, 0, 0, 0);

    if (Number.isNaN(dueDate.getTime())) {
      console.error(`Cannot schedule a watering reminder for plant ${plant.id}: invalid watering date.`);
      return undefined;
    }

    if (dueDate <= now) {
      const nextReminder = new Date(now);
      nextReminder.setHours(REMINDER_HOUR, 0, 0, 0);
      if (nextReminder <= now) {
        nextReminder.setDate(nextReminder.getDate() + 1);
      }
      return nextReminder;
    }

    return dueDate;
  }

  private isWateringReminder(notification: { extra?: unknown }): boolean {
    const extra = notification.extra;
    return typeof extra === 'object' && extra !== null && 'type' in extra && extra.type === REMINDER_TYPE;
  }
}
