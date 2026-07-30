import axios from 'axios';

// Base Axios instance configured for app.py Python backend
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Patient endpoints
export const registerPatient = async (data: any) => {
  const response = await api.post('/api/patient/register', data);
  return response.data;
};

// WhatsApp alert trigger endpoint
export const sendWhatsAppAlert = async (payload: { patientId: string; doctorPhone: string; message: string }) => {
  const response = await api.post('/api/notifications/whatsapp', payload);
  return response.data;
};

// Facial match lookup
export const scanFacialID = async (imageBlob: Blob) => {
  const formData = new FormData();
  formData.append('file', imageBlob);
  const response = await api.post('/api/face/recognition', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export default api;
