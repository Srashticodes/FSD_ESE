const axios = require('axios');

async function checkModels() {
  try {
    const res = await axios.get('https://openrouter.ai/api/v1/models');
    const freeModels = res.data.data.filter(m => m.pricing.prompt === '0' || m.id.includes('free')).map(m => m.id);
    console.log("Free Models available:", freeModels);
  } catch(e) {
    console.log(e);
  }
}
checkModels();
