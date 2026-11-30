import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { WeatherCard } from './features/weather/weather-card/weather-card';
import { ThemeToggle } from './shared/theme-toggle/theme-toggle';

@Component({
  selector: 'app-root',
  imports: [MatIcon, ThemeToggle, WeatherCard],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
