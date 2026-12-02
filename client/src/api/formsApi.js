import { apiRequest, getExportCsvUrl } from './client.js';

export const formsApi = {
  list: () => apiRequest('/forms'),
  getById: (id) => apiRequest(`/forms/${id}`),
  create: (payload) =>
    apiRequest('/forms', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/forms/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    apiRequest(`/forms/${id}`, {
      method: 'DELETE',
    }),
  getResponses: (id) => apiRequest(`/forms/${id}/responses`),
  getCsvDownloadUrl: (id) => getExportCsvUrl(id),
};
