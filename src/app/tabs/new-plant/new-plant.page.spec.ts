import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { NewPlantPage } from './new-plant.page';

describe('NewPlantPage', () => {
  let component: NewPlantPage;
  let fixture: ComponentFixture<NewPlantPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(NewPlantPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
