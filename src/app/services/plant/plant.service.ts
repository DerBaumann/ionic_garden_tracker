import { inject, Service, signal } from '@angular/core';
import type { PostgrestError } from '@supabase/supabase-js';
import { err, ok, type Result } from 'neverthrow';

import type { Plant, CreatePlant } from '../../models/plant/plant.model';
import { SupabaseService } from '../supabase.service';

const PLANTS_TABLE = 'plants';
const PLANT_IMAGES_BUCKET = 'plant-images'; // ADDED: storage bucket name

type ServiceError = PostgrestError | Error;
type ServiceResult<T> = Result<T, ServiceError>;

@Service()
export class PlantService {
  public plants = signal<Plant[]>([]);
  public supabase = inject(SupabaseService);

  public async loadSaved(): Promise<void> {
    const result = await this.getPlants();
    result.match(this.plants.set, (error) => {
      this.plants.set([]);
      console.error('Failed to load plants:', error.message);
    });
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

    const created = data as Plant;
    this.plants.update((current) => [created, ...current]);
    return ok(created);
  }

  public async getPlants(): Promise<ServiceResult<Plant[]>> {
    const { data, error } = await this.supabase.client.from(PLANTS_TABLE).select('*');
    if (error) {
      return err(error);
    }

    const plants = data as Plant[];
    this.plants.set(plants);
    return ok(plants);
  }

  public async getPlantById(id: number): Promise<ServiceResult<Plant>> {
    const { data, error } = await this.supabase.client.from(PLANTS_TABLE).select('*').eq('id', id).maybeSingle();
    if (error) {
      return err(error);
    }

    if (!data) {
      return err(new Error(`Plant ${id} not found`));
    }

    return ok(data as Plant);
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
