import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { EnvironmentProviders, Provider } from '@angular/core';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';

export default [
  // Tests turn off Material animations so tabs and panels switch instantly.
  { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
  // Tests never hit the real network: HttpTestingController answers instead.
  provideHttpClient(),
  provideHttpClientTesting(),
] satisfies (Provider | EnvironmentProviders)[];
