import { useAuthStore } from '@/stores/authStore';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export const api = {
  get: async (path: string) => {
    return await request('GET', path);
  },
  post: async (path: string, body: any) => {
    return await request('POST', path, body);
  },
  put: async (path: string, body: any) => {
    return await request('PUT', path, body);
  },
  delete: async (path: string) => {
    return await request('DELETE', path);
  },
};

async function request(method: string, path: string, body?: any) {
  const { session } = useAuthStore.getState();
  const token = session?.access_token;

  const headers = new Headers({
    'Content-Type': 'application/json',
  });

  if (token) {
    headers.append('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const responseData = await response.json();

  if (!response.ok) {
    throw new Error(responseData.error || 'API request failed');
  }

  return responseData;
}
