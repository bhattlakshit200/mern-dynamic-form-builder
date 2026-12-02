import { apiRequest } from './client.js';

export const publicApi = {
  getForm: (shareId) => apiRequest(`/public/forms/${shareId}`),
  submitResponse: (shareId, answers) =>
    apiRequest(`/public/forms/${shareId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),
};
