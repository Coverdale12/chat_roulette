import { getData } from "../fetchData";
import type { NominatimReverseResponse } from "shared/api/types/types";

export const fetchCountryByCoords = async (lat: number, lon: number) => {
  return getData<NominatimReverseResponse>(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`)
}

