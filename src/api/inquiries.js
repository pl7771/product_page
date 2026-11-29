import { apiFetch } from './client';

export const submitInquiry = (payload) =>
  apiFetch('/inquiries', { method: 'POST', body: JSON.stringify(payload) });

export const fetchInquiries = () => apiFetch('/admin/inquiries');

export const updateInquiryStatus = (id, status) =>
  apiFetch(`/admin/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });

export const removeInquiry = (id) => apiFetch(`/admin/inquiries/${id}`, { method: 'DELETE' });
