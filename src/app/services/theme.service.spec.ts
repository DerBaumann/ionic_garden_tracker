import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ThemeService } from './theme.service';

const preferences = vi.hoisted(() => ({
  get: vi.fn(),
  set: vi.fn(),
}));

vi.mock('@capacitor/preferences', () => ({ Preferences: preferences }));

describe('ThemeService', () => {
  let service: ThemeService | undefined;

  beforeEach(() => {
    vi.clearAllMocks();
    preferences.get.mockResolvedValue({ value: null });
    preferences.set.mockResolvedValue(undefined);
    TestBed.configureTestingModule({ providers: [ThemeService] });
  });

  afterEach(() => {
    service?.ngOnDestroy();
    document.documentElement.classList.remove('ion-palette-dark');
    document.documentElement.style.colorScheme = '';
    service = undefined;
    vi.restoreAllMocks();
  });

  it('loads the saved theme and applies the matching Ionic palette', async () => {
    preferences.get.mockResolvedValue({ value: 'dark' });
    service = TestBed.inject(ThemeService);

    await vi.waitFor(() => expect(service?.isReady()).toBe(true));

    expect(service.theme()).toBe('dark');
    expect(document.documentElement.classList.contains('ion-palette-dark')).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });

  it('persists and applies a newly selected theme', async () => {
    service = TestBed.inject(ThemeService);
    await vi.waitFor(() => expect(service?.isReady()).toBe(true));

    await service.setTheme('light');

    expect(preferences.set).toHaveBeenCalledWith({ key: 'app-theme', value: 'light' });
    expect(service.theme()).toBe('light');
    expect(document.documentElement.classList.contains('ion-palette-dark')).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  it('follows device theme changes while system theme is selected', async () => {
    let changeListener: ((event: MediaQueryListEvent) => void) | undefined;
    let prefersDark = false;
    const query: MediaQueryList = {
      media: '(prefers-color-scheme: dark)',
      get matches() {
        return prefersDark;
      },
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn((_type, listener) => {
        if (typeof listener === 'function') {
          changeListener = listener as (event: MediaQueryListEvent) => void;
        }
      }),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    };
    vi.spyOn(window, 'matchMedia').mockReturnValue(query);
    preferences.get.mockResolvedValue({ value: 'system' });
    service = TestBed.inject(ThemeService);
    await vi.waitFor(() => expect(service?.isReady()).toBe(true));

    prefersDark = true;
    changeListener?.(new Event('change') as MediaQueryListEvent);

    expect(document.documentElement.classList.contains('ion-palette-dark')).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });
});
