import api from './api';

export async function getHealth() {
  // The API returns 503 when the database is down but still sends a body we want to show.
  try {
    const { data } = await api.get('/health');
    return data;
  } catch (err) {
    if (err.status === 503) return { success: false, status: 'degraded', database: 'disconnected' };
    throw err;
  }
}
