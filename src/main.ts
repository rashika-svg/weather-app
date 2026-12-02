import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { showCredits } from './app/core/credits/credits';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
showCredits();
