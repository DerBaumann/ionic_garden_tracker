import { inject, Service, signal, type OnDestroy } from '@angular/core';
import { App } from '@capacitor/app';
import { Network } from '@capacitor/network';
import type { PostgrestError } from '@supabase/supabase-js';
import { err, ok, type Result } from 'neverthrow';

import type { Plant, CreatePlant } from '../../models/plant/plant.model';
import { SupabaseService } from '../supabase.service';

import { PlantCacheService } from './plant-cache.service';
import { WateringReminderService } from './watering-reminder.service';

const PLANTS_TABLE = 'plants';
const PLANT_IMAGES_BUCKET = 'plant-images'; // ADDED: storage bucket name

type ServiceError = PostgrestError | Error;
type ServiceResult<T> = Result<T, ServiceError>;

@Service()
export class PlantService implements OnDestroy {
  public plants = signal<Plant[]>([]);
  public supabase = inject(SupabaseService);
  private plantCache = inject(PlantCacheService);
  private wateringReminder = inject(WateringReminderService);
  private syncRequest: Promise<ServiceResult<Plant[]>> | undefined;
  private networkListener: { remove: () => Promise<void> } | undefined;
  private appStateListener: { remove: () => Promise<void> } | undefined;

  constructor() {
    void App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        void this.syncAfterReconnect();
      }
    })
      .then((listener) => {
        this.appStateListener = listener;
      })
      .catch((error: unknown) => {
        console.error('Failed to monitor app state:', this.toError(error).message);
      });

    void Network.addListener('networkStatusChange', ({ connected }) => {
      if (connected) {
        void this.syncAfterReconnect();
      }
    })
      .then((listener) => {
        this.networkListener = listener;
      })
      .catch((error: unknown) => {
        console.error('Failed to monitor network status:', this.toError(error).message);
      });
  }

  public ngOnDestroy(): void {
    if (this.networkListener) {
      void this.networkListener.remove().catch((error: unknown) => {
        console.error('Failed to stop network monitoring:', this.toError(error).message);
      });
    }
    if (this.appStateListener) {
      void this.appStateListener.remove().catch((error: unknown) => {
        console.error('Failed to stop app state monitoring:', this.toError(error).message);
      });
    }
  }

  public async loadSaved(): Promise<void> {
    const result = await this.getPlants();
    result.match(
      () => undefined,
      (error) => console.error('Failed to load plants:', error.message),
    );
  }

  public async savePlant(newPlant: CreatePlant): Promise<ServiceResult<Plant>> {
    const uploadResult = await this.uploadImage(newPlant.image);
    if (uploadResult.isErr()) {
      return err(uploadResult.error);
    }

    const { data, error } = await this.supabase.client
      .from(PLANTS_TABLE)
      .insert({ ...newPlant, image: uploadResult.value })
      .select('*')
      .single();

    if (error) {
      return err(error);
    }

    const created = this.normalizePlant(data as Plant);
    this.plants.update((current) => [created, ...current]);
    try {
      await this.plantCache.upsertPlant(created);
    } catch (cacheError) {
      console.error('Failed to cache saved plant:', this.toError(cacheError).message);
    }
    await this.synchronizeWateringReminders(this.plants());
    return ok(created);
  }

  public async markPlantWatered(id: number): Promise<ServiceResult<Plant>> {
    if (!(await this.isOnline())) {
      return err(new Error('Marking a plant as watered requires an internet connection.'));
    }

    try {
      const { data, error } = await this.supabase.client
        .from(PLANTS_TABLE)
        .update({ last_watered: new Date().toISOString() })
        .eq('id', id)
        .select('*')
        .single();
      if (error) {
        return err(error);
      }

      const updatedPlant = this.normalizePlant(data as Plant);
      this.plants.update((current) => [updatedPlant, ...current.filter((plant) => plant.id !== updatedPlant.id)]);
      try {
        await this.plantCache.upsertPlant(updatedPlant);
        this.plants.set(await this.plantCache.getPlants());
      } catch (cacheError) {
        console.error('Failed to cache watered plant:', this.toError(cacheError).message);
      }
      await this.synchronizeWateringReminders(this.plants());
      return ok(updatedPlant);
    } catch (error) {
      return err(this.toError(error));
    }
  }

  public async updatePlant(id: number, updatedPlant: CreatePlant): Promise<ServiceResult<Plant>> {
    if (!(await this.isOnline())) {
      return err(new Error('Updating a plant requires an internet connection.'));
    }

    const uploadResult = await this.uploadImage(updatedPlant.image);
    if (uploadResult.isErr()) {
      return err(uploadResult.error);
    }

    try {
      const { data, error } = await this.supabase.client
        .from(PLANTS_TABLE)
        .update({ ...updatedPlant, image: uploadResult.value })
        .eq('id', id)
        .select('*')
        .single();
      if (error) {
        return err(error);
      }

      const plant = this.normalizePlant(data as Plant);
      this.plants.update((current) => [plant, ...current.filter((currentPlant) => currentPlant.id !== id)]);
      try {
        await this.plantCache.upsertPlant(plant);
      } catch (cacheError) {
        console.error('Failed to cache updated plant:', this.toError(cacheError).message);
      }
      await this.synchronizeWateringReminders(this.plants());
      return ok(plant);
    } catch (error) {
      return err(this.toError(error));
    }
  }

  public async deletePlant(id: number): Promise<ServiceResult<void>> {
    if (!(await this.isOnline())) {
      return err(new Error('Deleting a plant requires an internet connection.'));
    }

    try {
      const { error } = await this.supabase.client.from(PLANTS_TABLE).delete().eq('id', id).select('id').single();
      if (error) {
        return err(error);
      }

      this.plants.update((current) => current.filter((plant) => plant.id !== id));
      try {
        const cachedPlants = await this.plantCache.getPlants();
        const remainingPlants = cachedPlants.filter((plant) => plant.id !== id);
        await this.plantCache.replacePlants(remainingPlants);
        this.plants.set(remainingPlants);
      } catch (cacheError) {
        console.error('Failed to remove deleted plant from cache:', this.toError(cacheError).message);
      }
      await this.synchronizeWateringReminders(this.plants());
      return ok(undefined);
    } catch (error) {
      return err(this.toError(error));
    }
  }

  public async getPlants(): Promise<ServiceResult<Plant[]>> {
    const cachedResult = await this.readCachedPlants();
    if (cachedResult.isOk()) {
      this.plants.set(cachedResult.value);
    }

    if (!(await this.isOnline())) {
      if (cachedResult.isOk()) {
        await this.synchronizeWateringReminders(cachedResult.value);
      }
      return cachedResult;
    }

    return this.syncFromSupabase(cachedResult);
  }

  private async syncFromSupabase(cachedResult: ServiceResult<Plant[]>): Promise<ServiceResult<Plant[]>> {
    if (this.syncRequest) {
      return this.syncRequest;
    }

    const syncRequest = this.syncPlants(cachedResult);
    this.syncRequest = syncRequest;
    try {
      return await syncRequest;
    } finally {
      if (this.syncRequest === syncRequest) {
        this.syncRequest = undefined;
      }
    }
  }

  public async getPlantById(id: number): Promise<ServiceResult<Plant>> {
    const cachedResult = await this.readCachedPlants();
    const cachedPlant = cachedResult.isOk() ? cachedResult.value.find((plant) => plant.id === id) : undefined;

    if (!(await this.isOnline())) {
      return cachedPlant
        ? ok(cachedPlant)
        : err(cachedResult.isErr() ? cachedResult.error : new Error(`Plant ${id} not found`));
    }

    try {
      const { data, error } = await this.supabase.client.from(PLANTS_TABLE).select('*').eq('id', id).maybeSingle();
      if (error) {
        if (cachedPlant) {
          console.warn(`Could not load plant ${id} from Supabase; using cached plant:`, error.message);
          return ok(cachedPlant);
        }
        return err(error);
      }

      if (!data) {
        return err(new Error(`Plant ${id} not found`));
      }

      const plant = this.normalizePlant(data as Plant);
      try {
        await this.plantCache.upsertPlant(plant);
      } catch (cacheError) {
        console.error('Failed to cache plant details:', this.toError(cacheError).message);
      }
      return ok(plant);
    } catch (error) {
      const requestError = this.toError(error);
      if (cachedPlant) {
        console.warn(`Could not load plant ${id} from Supabase; using cached plant:`, requestError.message);
        return ok(cachedPlant);
      }
      return err(requestError);
    }
  }

  private async readCachedPlants(): Promise<ServiceResult<Plant[]>> {
    try {
      return ok(await this.plantCache.getPlants());
    } catch (error) {
      return err(this.toError(error));
    }
  }

  private async syncPlants(cachedResult: ServiceResult<Plant[]>): Promise<ServiceResult<Plant[]>> {
    try {
      const { data, error } = await this.supabase.client.from(PLANTS_TABLE).select('*');
      if (error) {
        return this.useCacheOrError(cachedResult, error);
      }

      const plants = (data as Plant[]).map((plant) => this.normalizePlant(plant));
      this.plants.set(plants);
      try {
        await this.plantCache.replacePlants(plants);
      } catch (cacheError) {
        console.error('Failed to cache plants from Supabase:', this.toError(cacheError).message);
      }
      await this.synchronizeWateringReminders(plants);
      return ok(plants);
    } catch (error) {
      return this.useCacheOrError(cachedResult, this.toError(error));
    }
  }

  private async useCacheOrError(
    cachedResult: ServiceResult<Plant[]>,
    error: ServiceError,
  ): Promise<ServiceResult<Plant[]>> {
    if (cachedResult.isOk()) {
      console.warn('Could not sync plants with Supabase; using cached plants:', error.message);
      this.plants.set(cachedResult.value);
      await this.synchronizeWateringReminders(cachedResult.value);
      return cachedResult;
    }

    return err(error);
  }

  private async synchronizeWateringReminders(plants: Plant[]): Promise<void> {
    try {
      await this.wateringReminder.synchronize(plants);
    } catch (error) {
      console.error('Failed to schedule watering reminders:', this.toError(error).message);
    }
  }

  private async isOnline(): Promise<boolean> {
    try {
      const { connected } = await Network.getStatus();
      return connected;
    } catch (error) {
      console.warn('Could not read network status; using browser status:', this.toError(error).message);
      return typeof navigator === 'undefined' || navigator.onLine;
    }
  }

  private async syncAfterReconnect(): Promise<void> {
    const cachedResult = await this.readCachedPlants();
    if (cachedResult.isOk()) {
      this.plants.set(cachedResult.value);
    }

    const result = await this.syncFromSupabase(cachedResult);
    result.match(
      () => undefined,
      (error) => console.error('Failed to sync plants after reconnecting:', error.message),
    );
  }

  private normalizePlant(plant: Plant): Plant {
    return {
      ...plant,
      last_watered: plant.last_watered ? new Date(plant.last_watered) : undefined,
      weeks_until_harvest: plant.weeks_until_harvest ?? undefined,
      seeding_time: new Date(plant.seeding_time),
      created_at: new Date(plant.created_at),
      updated_at: new Date(plant.updated_at),
    };
  }

  private toError(error: unknown): Error {
    return error instanceof Error ? error : new Error(String(error));
  }

  // ADDED: converts DataUrl to Blob, uploads to Supabase Storage, and returns a short public URL
  private async uploadImage(imageDataUrl: string): Promise<Result<string, Error>> {
    if (!imageDataUrl.startsWith('data:')) {
      return ok(imageDataUrl);
    }

    try {
      const response = await fetch(imageDataUrl);
      const blob = await response.blob();
      const extension = blob.type.split('/')[1] || 'jpg';
      const filePath = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

      const { error: uploadError } = await this.supabase.client.storage
        .from(PLANT_IMAGES_BUCKET)
        .upload(filePath, blob, { contentType: blob.type });

      if (uploadError) {
        return err(uploadError);
      }

      const { data } = this.supabase.client.storage.from(PLANT_IMAGES_BUCKET).getPublicUrl(filePath);

      return ok(data.publicUrl);
    } catch (e) {
      return err(e instanceof Error ? e : new Error('Image upload failed'));
    }
  }
}
