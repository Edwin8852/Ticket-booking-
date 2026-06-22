const aiClient = require('../../config/ai');
const trainService = require('../Train/train.service');
const busService = require('../Bus/bus.service');
const flightService = require('../Flight/flight.service');

class AIService {
  async processChat(userMessage) {
    const prompt = `
      You are an AI Travel Assistant. Extract the travel intent from the user's message.
      Return ONLY a raw JSON object (no markdown, no backticks) with the following keys:
      - source (string)
      - destination (string)
      - date (string, YYYY-MM-DD or descriptive like "Tomorrow")
      - budget (number, optional)
      - preferredTransport (string, 'Train', 'Bus', 'Flight', or 'Any')
      
      User Message: "${userMessage}"
    `;

    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    try {
      const jsonText = response.text().replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
      const extractedData = JSON.parse(jsonText);
      return extractedData;
    } catch (e) {
      throw new Error('Failed to parse AI response. Please provide clearer travel details.');
    }
  }

  async generateRecommendation(searchResults, userPreferences) {
    const prompt = `
      You are a helpful travel assistant.
      User Preferences: ${JSON.stringify(userPreferences)}
      Search Results: ${JSON.stringify(searchResults)}

      Provide a short, friendly conversational response recommending the best option (Fastest, Cheapest, or best overall value).
      Do not use formatting, just plain text.
    `;

    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text();
  }

  async handleFullInteraction(userMessage) {
    // 1. Extract Intent
    const intent = await this.processChat(userMessage);

    if (!intent.source || !intent.destination) {
      return {
        ai_message: "I couldn't quite catch where you want to go. Could you tell me your source and destination?",
        intent: intent,
        results: null
      };
    }

    // 2. Search Database
    const searchParams = {
      source: intent.source,
      destination: intent.destination,
      date: intent.date
    };

    let allResults = { trains: [], buses: [], flights: [] };

    if (intent.preferredTransport === 'Train' || intent.preferredTransport === 'Any' || !intent.preferredTransport) {
      allResults.trains = await trainService.searchTrains(searchParams);
    }
    if (intent.preferredTransport === 'Bus' || intent.preferredTransport === 'Any' || !intent.preferredTransport) {
      allResults.buses = await busService.searchBuses(searchParams);
    }
    if (intent.preferredTransport === 'Flight' || intent.preferredTransport === 'Any' || !intent.preferredTransport) {
      allResults.flights = await flightService.searchFlights(searchParams);
    }

    // 3. Recommend Option
    const aiRecommendation = await this.generateRecommendation(allResults, intent);

    return {
      ai_message: aiRecommendation,
      intent: intent,
      results: allResults
    };
  }
}

module.exports = new AIService();
