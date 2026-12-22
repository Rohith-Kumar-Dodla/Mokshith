import api from './api';
import { unwrapApiData } from '../utils/apiResponse';

const endpoint = '/supplier-catalog';
export const readSupplierCatalogue = (path, params, signal) =>
  api.get(endpoint + path, { params, signal }).then(response => unwrapApiData(response.data));
export const saveSupplierCatalogue = (path, payload) => api.post(endpoint + path, payload);
