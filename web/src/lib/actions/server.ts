const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
const AUTH_BASE_URL = process.env.BETTER_AUTH_URL || 'http://localhost:3000';


const TOKEN_ENDPOINT = `${AUTH_BASE_URL}/api/auth/token`;

export async function fetchData(endpoint:string) {
  // Obtain the Better Auth JWT for the current session (cookie-based).
  const API_ENDPOINT = `${API_BASE_URL}${endpoint}`
  const tokenResponse = await fetch(TOKEN_ENDPOINT, { credentials: 'include' });
  if (!tokenResponse.ok) {
    throw new Error('Your session could not be verified. Please sign in again.');
  }
  
  let token: string | null = null;
  try {
    const tokenPayload = (await tokenResponse.json()) as { token?: string };
    token = tokenPayload.token ?? null;
  } catch {
    token = null;
  }
  if (!token) {
    throw new Error('Your session could not be verified. Please sign in again.');
  }

  let response: Response;
  try {
    response = await fetch(API_ENDPOINT, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    throw new Error('Could not reach the server. Please try again.');
  }

  let payload;
  try {
    payload = (await response.json());
  } catch {
    payload = null;
  }
  console.log(payload);
  if (!response.ok || !payload?.success) {
    throw new Error(payload?.error?.message || 'Failed to load data.');
  }
  return payload;
}