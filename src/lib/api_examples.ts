// Example axios FormData usage for creating a property and initiating Mpesa STK push
import api from '../api/axios';

export async function createPropertyExample(formFields: any, imageFiles: File[], floorFiles: File[], features: string[]) {
  const fd = new FormData();
  // append scalar fields
  Object.entries(formFields).forEach(([k,v]) => {
    fd.append(k, String(v));
  });

  // append images - expected by backend as 'ImagesProperty'
  imageFiles.forEach((f) => fd.append('ImagesProperty', f));

  // append floor plan images
  floorFiles.forEach((f) => fd.append('ImageFloorProperty', f));

  // append features - repeated fields
  features.forEach(feat => fd.append('Features_Property', feat));

  // send multipart request; axios instance sets CSRF header automatically
  const resp = await api.post('/property/properties/create/', fd, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return resp.data;
}

export async function initiateMpesaStk(listingId: number, phone: string, amount: number) {
  const resp = await api.post(`/payments/mpesa/stk/${listingId}/`, { phone, amount });
  return resp.data; // mpesa client response includes CheckoutRequestID etc
}
