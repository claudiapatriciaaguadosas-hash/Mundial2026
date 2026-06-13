// api/matches.js
// Funcion serverless de Vercel - actua como proxy entre el navegador y football-data.org
// El navegador no puede llamar la API directamente (CORS), pero este servidor si puede.

export default async function handler(req, res) {
  // Permitir llamadas desde cualquier origen (el propio sitio en Vercel)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const API_TOKEN = process.env.API_TOKEN || '1aba278223ca45b996afba3be58c4053';

  try {
    const response = await fetch(
      'https://api.football-data.org/v4/competitions/WC/matches',
      {
        headers: {
          'X-Auth-Token': API_TOKEN,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('football-data.org error:', response.status, errorText);
      return res.status(response.status).json({
        error: 'Error de la API de football-data.org',
        status: response.status,
        detail: errorText,
      });
    }

    const data = await response.json();
    
    // Cache de 60 segundos para no gastar el limite de la API
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate');
    
    return res.status(200).json(data);

  } catch (err) {
    console.error('Proxy error:', err.message);
    return res.status(500).json({ error: err.message });
  }
}
