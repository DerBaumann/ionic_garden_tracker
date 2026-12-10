import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ThemeService } from '../../services/theme.service';

import { SettingsPage } from './settings.page';

describe('SettingsPage', () => {
  let component: SettingsPage;
  let fixture: ComponentFixture<SettingsPage>;
  const themeService = {
    theme: () => 'system',
    isReady: () => true,
    setTheme: vi.fn<(theme: 'light' | 'dark' | 'system') => Promise<void>>(),
  };

  beforeEach(() => {
    themeService.setTheme.mockClear();
    themeService.setTheme.mockResolvedValue();
    TestBed.configureTestingModule({
      providers: [{ provide: ThemeService, useValue: themeService }],
    });
    fixture = TestBed.createComponent(SettingsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('saves the selected theme', async () => {
    await component.updateTheme('dark');

    expect(themeService.setTheme).toHaveBeenCalledWith('dark');
    expect(component.saveError()).toBe('');
  });
});
