export interface City {
  name: string;
  latitude: number;
  longitude: number;
  // Tells apart places that share a name, like the many Springfields.
  region?: string;
}
