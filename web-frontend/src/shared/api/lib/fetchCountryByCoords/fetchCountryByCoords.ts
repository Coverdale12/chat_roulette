import axios from "axios";
import type { NominatimReverseResponse } from "shared/api/types/types";

export const fetchCountryByCoords = async (lat: number, lon: number):Promise<NominatimReverseResponse> => {
  try {
    const url = await `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
    const response = await axios.get(url)
    return response.data
  } catch (error) {
    throw error
  }
}

