const fetch = require('node-fetch'); // Ensure node-fetch or use native fetch if Node 18+
// In Node >= 18 native fetch is available. Assuming Node >= 18.

const searchAPI = async () => {
  const payload = {
    source: "Chennai",
    destination: "Bangalore",
    travelDate: new Date().toISOString() // Try today's date
  };

  const headers = { 'Content-Type': 'application/json' };

  try {
    const trainRes = await fetch('http://localhost:5000/api/search/train', { method: 'POST', headers, body: JSON.stringify(payload) });
    const trainData = await trainRes.json();
    console.log(`Train search results: ${trainData.data ? trainData.data.length : 0}`);

    const busRes = await fetch('http://localhost:5000/api/search/bus', { method: 'POST', headers, body: JSON.stringify(payload) });
    const busData = await busRes.json();
    console.log(`Bus search results: ${busData.data ? busData.data.length : 0}`);

    const flightRes = await fetch('http://localhost:5000/api/search/flight', { method: 'POST', headers, body: JSON.stringify(payload) });
    const flightData = await flightRes.json();
    console.log(`Flight search results: ${flightData.data ? flightData.data.length : 0}`);
  } catch (err) {
    console.error('API Verification Failed:', err);
  }
};

searchAPI();
