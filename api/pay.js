export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { amount, plan } = req.body;
    const allowed = {
      EKONDO1: 250,
      CHRISNET500: 500,
      CHRISNET_DAY: 1000,
      EKONDO2: 2500,
      CHRISNET_DAY7: 5000,
      CHRISNET_MONTH: 15000
    };
    if (!allowed[plan] || allowed[plan] !== amount) {
      return res.status(400).json({ error: 'Invalid plan' });
    }

    const response = await fetch('https://live.fapshi.com/initiate-pay', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apiuser': process.env.FAPSHI_API_USER,
        'apikey': process.env.FAPSHI_API_KEY
      },
      body: JSON.stringify({
        amount: amount,
        externalId: 'CHRISNET-' + plan + '-' + Date.now(),
        userId: 'chrisnet-' + Date.now(),
        redirectUrl: 'https://chrisnet-website.vercel.app/success.html',
        message: 'CHRIS-NET WiFi - ' + plan
      })
    });

    const data = await response.json();
    if (!response.ok) return res.status(400).json({ error: data.message || 'Fapshi error' });
    return res.status(200).json(data);
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
}
