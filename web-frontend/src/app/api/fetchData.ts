import axios from "axios";
import { apiUrl } from "app/constants/apiUrl";
// import { apiToken } from "app/constants/apiUrl";

// const config = {
//   headers: { Authorization: `Bearer ${apiToken}` }
// }

export const getData = async <T>(url: string): Promise<T> => {

  try {
    const response = await axios.get(apiUrl + url)

    return response.data.data
  } catch (err) {
    if (axios.isAxiosError(err)) {
      if (err.message === 'Network Error') {
        throw new Error("Ошибка подключения к серверу!")
      }
    }
    throw new Error(`Error! ${err}`)
  }
}
