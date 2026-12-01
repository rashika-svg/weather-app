import { createCityParams, getCityFromLink, isSameCity } from './city-link';

const mysuru = { name: 'Mysuru', latitude: 12.31, longitude: 76.64 };

describe('createCityParams', () => {
  it('turns a city into the part of a link that remembers it', () => {
    expect(createCityParams({ ...mysuru, region: 'Karnataka, India' })).toEqual({
      city: 'Mysuru',
      lat: 12.31,
      lon: 76.64,
    });
  });
});

describe('getCityFromLink', () => {
  it('reads the city back from a link', () => {
    expect(getCityFromLink('Mysuru', '12.31', '76.64')).toEqual(mysuru);
  });

  it('accepts the equator, where the latitude is 0', () => {
    expect(getCityFromLink('Null Island', '0', '0')?.latitude).toBe(0);
  });

  it('finds no city when part of it is missing', () => {
    expect(getCityFromLink(undefined, undefined, undefined)).toBeUndefined();
    expect(getCityFromLink('Mysuru', '12.31', undefined)).toBeUndefined();
    expect(getCityFromLink('Mysuru', '', '76.64')).toBeUndefined();
    expect(getCityFromLink('   ', '12.31', '76.64')).toBeUndefined();
  });

  it('finds no city when someone edits the link into nonsense', () => {
    expect(getCityFromLink('Mysuru', 'banana', '76.64')).toBeUndefined();
    expect(getCityFromLink('Mysuru', '91', '76.64')).toBeUndefined();
    expect(getCityFromLink('Mysuru', '12.31', '-181')).toBeUndefined();
    expect(getCityFromLink('Mysuru', 'Infinity', '76.64')).toBeUndefined();
    expect(getCityFromLink('M'.repeat(81), '12.31', '76.64')).toBeUndefined();
  });

  it('survives a link that says the same thing twice, like ?lat=1&lat=2', () => {
    expect(getCityFromLink('Mysuru', ['1', '2'], '76.64')).toBeUndefined();
    expect(getCityFromLink(['Mysuru', 'Paris'], '12.31', '76.64')).toBeUndefined();
  });
});

describe('isSameCity', () => {
  it('compares the name and the place, and ignores the region', () => {
    expect(isSameCity(mysuru, { ...mysuru, region: 'Karnataka, India' })).toBe(true);
    expect(isSameCity(mysuru, { ...mysuru, name: 'Mysore' })).toBe(false);
    expect(isSameCity(mysuru, { ...mysuru, latitude: 12.32 })).toBe(false);
  });

  it('knows the difference between a city and no city', () => {
    expect(isSameCity(undefined, undefined)).toBe(true);
    expect(isSameCity(mysuru, undefined)).toBe(false);
  });
});
