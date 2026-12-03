import axios from 'axios';

/** Turns Django REST Framework errors (and network errors) into one readable message. */
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return 'Cannot reach the server. Check your internet connection and API address.';
    const data = err.response.data;
    if (typeof data === 'string') return data;
    if (data?.detail) return String(data.detail);
    if (data && typeof data === 'object') {
      const parts = Object.entries(data).map(([field, msgs]) => {
        const text = Array.isArray(msgs) ? msgs.join(' ') : String(msgs);
        return field === 'non_field_errors' ? text : `${field}: ${text}`;
      });
      if (parts.length) return parts.join('\n');
    }
    return `Request failed (${err.response.status}).`;
  }
  return 'Something went wrong. Please try again.';
}
