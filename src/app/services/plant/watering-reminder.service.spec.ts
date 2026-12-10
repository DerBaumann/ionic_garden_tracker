import { TestBed } from '@angular/core/testing';
import { Capacitor } from '@capacitor/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Plant } from '../../models/plant/plant.model';

import { WateringReminderService } from './watering-reminder.service';

const localNotifications = vi.hoisted(() => ({
  checkPermissions: vi.fn(),
  getDeliveredNotifications: vi.fn(),
  getPending: vi.fn(),
  requestPermissions: vi.fn(),
  schedule: vi.fn(),
  cancel: vi.fn(),
  removeDeliveredNotifications: vi.fn(),
}));

vi.mock('@capacitor/local-notifications', () => ({ LocalNotifications: localNotifications }));

describe('WateringReminderService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({ providers: [WateringReminderService] });
    localNotifications.getPending.mockResolvedValue({ notifications: [] });
    localNotifications.getDeliveredNotifications.mockResolvedValue({ notifications: [] });
    localNotifications.checkPermissions.mockResolvedValue({ display: 'granted' });
    localNotifications.schedule.mockResolvedValue({ notifications: [] });
  });

  const plant: Plant = {
    id: 12,
    name: 'Tomato',
    image: 'tomato.jpg',
    watering_interval_days: 2,
    last_watered: new Date(2026, 11, 1, 8),
    seeding_time: new Date(2026, 10, 1, 8),
    health: 8,
    growth_state: 'vegetative',
    created_at: new Date(2026, 10, 1, 8),
    updated_at: new Date(2026, 10, 1, 8),
  };

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('schedules daily reminders starting on the next watering date', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 1, 7));
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);

    const service = TestBed.inject(WateringReminderService);
    await service.synchronize([plant]);

    const schedule = localNotifications.schedule.mock.calls[0]?.[0];
    expect(schedule?.notifications).toHaveLength(30);
    expect(schedule?.notifications[0]?.schedule?.at).toEqual(new Date(2026, 11, 3, 9));
    expect(schedule?.notifications[1]?.schedule?.at).toEqual(new Date(2026, 11, 4, 9));
  });

  it('does not request notification permission on the web platform', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false);

    const service = TestBed.inject(WateringReminderService);
    await service.synchronize([plant]);

    expect(localNotifications.checkPermissions).not.toHaveBeenCalled();
  });
});
