const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: '*' })); // opened for demo purposes
app.use(express.json());

const port = 5001;
const OPENFDA_API_URL = process.env.OPENFDA_API_URL;

// Search endpoint
app.get('/meds/medications', async (req, res) => {
  const { q } = req.query;
  if (!q || !q.trim()) return res.status(400).json({ error: 'Missing search term' });

  try {
    const searchTerm = encodeURIComponent(`generic_name:${q}* OR brand_name:${q}*`);
    const url = `${OPENFDA_API_URL}?search=${searchTerm}&limit=10`;

    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    const data = await response.json();
    
    const results = (data.results || []).map(item => ({
      product_ndc: item.product_ndc || 'Unknown',
      brand_name: item.brand_name || 'Unknown',
      generic_name: item.generic_name || 'Unknown',
      dosage_form: item.dosage_form || 'Unknown',
      route: Array.isArray(item.route) ? item.route : [item.route || 'Unknown']
    }));

    res.json(results);

  } catch (err) {
    console.error('OpenFDA API error:', err);
    res.json([]);
  }
});

app.listen(port, '0.0.0.0', () => console.log(`Meds service running on port ${port}`));
