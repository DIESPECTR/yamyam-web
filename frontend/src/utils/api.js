export const getApiUrl = () => {
  let url = (import.meta.env.VITE_API_URL || 'https://khrum-production.up.railway.app').trim();
  if (!url.startsWith('http')) url = `https://${url}`;
  return url.replace(/\/+$/, '');
};
