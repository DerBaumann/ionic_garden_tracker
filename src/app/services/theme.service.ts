import { Injectable, signal, type OnDestroy } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

export type AppTheme = 'light' | 'dark' | 'system';

const THEME_STORAGE_KEY = 'app-theme';

export function isAppTheme(value: unknown): value is AppTheme {
  return value === 'light' || value === 'dark' || value === 'system';
}

@Injectable({ providedIn: 'root' })
export class ThemeService implements OnDestroy {
  public readonly theme = signal<AppTheme>('system');
  public readonly isReady = signal(false);
  private readonly darkModeQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : undefined;

  private readonly systemPreferenceChanged = (): void => {
    if (this.theme() === 'system') {
      this.applyTheme('system');
    }
  };

  constructor() {
    this.darkModeQuery?.addEventListener('change', this.systemPreferenceChanged);
    void this.loadPreference();
  }

  public ngOnDestroy(): void {
    this.darkModeQuery?.removeEventListener('change', this.systemPreferenceChanged);
  }

  public async setTheme(theme: AppTheme): Promise<void> {
    await Preferences.set({ key: THEME_STORAGE_KEY, value: theme });
    this.theme.set(theme);
    this.applyTheme(theme);
  }

  private async loadPreference(): Promise<void> {
    try {
      const { value } = await Preferences.get({ key: THEME_STORAGE_KEY });
      if (value !== null && !isAppTheme(value)) {
        console.error(`Ignoring invalid stored theme preference: ${value}`);
      }

      const theme = isAppTheme(value) ? value : 'system';
      this.theme.set(theme);
      this.applyTheme(theme);
    } catch (error) {
      console.error('Failed to load theme preference:', this.toError(error).message);
      this.applyTheme('system');
    } finally {
      this.isReady.set(true);
    }
  }

  private applyTheme(theme: AppTheme): void {
    if (typeof document === 'undefined') {
      return;
    }

    const isDark = theme === 'dark' || (theme === 'system' && this.darkModeQuery?.matches === true);
    document.documentElement.classList.toggle('ion-palette-dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }

  private toError(error: unknown): Error {
    return error instanceof Error ? error : new Error(String(error));
  }
}
