import type { Routes } from '@angular/router';

import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'home',
        loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'new-plant',
        loadComponent: () => import('./new-plant/new-plant.page').then((m) => m.NewPlantPage),
      },
      {
        path: 'settings',
        loadComponent: () => import('./settings/settings.page').then((m) => m.SettingsPage),
      },
      {
        path: 'plant/:id/edit',
        loadComponent: () => import('./plant-edit/plant-edit.page').then((m) => m.PlantEditPage),
      },
      {
        path: 'plant/:id',
        loadComponent: () => import('./plant-details/plant-details.page').then((m) => m.PlantDetailsPage),
      },
      {
        path: '',
        redirectTo: '/tabs/home',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/home',
    pathMatch: 'full',
  },
];
