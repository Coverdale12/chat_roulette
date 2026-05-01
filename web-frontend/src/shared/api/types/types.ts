// Базовый ответ от Nominatim
export interface NominatimReverseResponse {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  lat: string;
  lon: string;
  display_name: string;
  address: NominatimAddress;
  boundingbox: [string, string, string, string];
}

export interface NominatimAddress {
  country: string;
  country_code: string;     // 'ru', 'us', 'de' (нижний регистр)
  state?: string;
  city?: string;
  town?: string;
  village?: string;
  road?: string;
  house_number?: string;
  postcode?: string;
  [key: string]: string | undefined; // Другие возможные поля
}