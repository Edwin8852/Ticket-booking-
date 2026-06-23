const aiClient = require('../../config/ai');
const trainService = require('../Train/train.service');
const busService = require('../Bus/bus.service');
const flightService = require('../Flight/flight.service');

class AIService {
  async processChat(userMessage) {
    const prompt = `
      You are an AI Travel Assistant. Extract the travel intent from the user's message.
      Return ONLY a raw JSON object (no markdown, no backticks) with the following exact keys:
      - source (string or null)
      - destination (string or null)
      - travelDate (string, YYYY-MM-DD or descriptive like "Tomorrow", or null)
      - transportType (string, "train", "bus", "flight", or "any")
      - budget (number or null)
      - passengers (number, default 1)
      - preference (string, "cheapest", "fastest", "best", or null)
      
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
      User Intent: ${JSON.stringify(userPreferences)}
      Smart Comparison Results: ${JSON.stringify(searchResults)}

      Provide a short, friendly conversational response recommending the best option based on their preference (Fastest, Cheapest, or best overall value).
      If they asked for cheapest, emphasize the cheapest. If they asked for fastest, emphasize the fastest.
      Explain why you are recommending it (e.g. "The cheapest option is a Bus for ₹650...").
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
        aiMessage: "I couldn't quite catch where you want to go. Could you tell me your source and destination?",
        intent: intent,
        results: null
      };
    }

    // 2. Search Database
    const searchParams = {
      source: intent.source,
      destination: intent.destination,
      travelDate: intent.travelDate,
      maxPrice: intent.budget
    };

    let trains = [];
    let buses = [];
    let flights = [];

    const tType = (intent.transportType || 'any').toLowerCase();

    if (tType === 'train' || tType === 'any') {
      trains = await trainService.searchTrains(searchParams);
      trains = trains.map(t => ({ ...t.toJSON(), type: 'Train' }));
    }
    if (tType === 'bus' || tType === 'any') {
      buses = await busService.searchBuses(searchParams);
      buses = buses.map(b => ({ ...b.toJSON(), type: 'Bus' }));
    }
    if (tType === 'flight' || tType === 'any') {
      flights = await flightService.searchFlights(searchParams);
      flights = flights.map(f => ({ ...f.toJSON(), type: 'Flight' }));
    }

    // Filter by passengers locally to ensure accuracy across all models
    const passengers = intent.passengers || 1;
    let allOptions = [...trains, ...buses, ...flights].filter(item => item.availableSeats >= passengers);

    // 3. Smart Comparison Logic
    let cheapest = null;
    let fastest = null;
    let bestValue = null;

    if (allOptions.length > 0) {
      cheapest = [...allOptions].sort((a, b) => Number(a.price) - Number(b.price))[0];
      fastest = [...allOptions].sort((a, b) => Number(a.duration) - Number(b.duration))[0];
      
      // Best Value heuristic: Price * Duration (lowest is best)
      bestValue = [...allOptions].sort((a, b) => (Number(a.price) * Number(a.duration)) - (Number(b.price) * Number(b.duration)))[0];
    }

    const structuredResults = {
      cheapest,
      fastest,
      bestValue
    };

    // 4. Recommend Option
    const aiRecommendation = await this.generateRecommendation(structuredResults, intent);

    return {
      aiMessage: aiRecommendation,
      intent: intent,
      results: structuredResults
    };
  }

  async extractPlannerIntent(userMessage) {
    const prompt = `
      Extract the travel planner constraints from the user's message.
      Return ONLY a raw JSON object (no markdown, no backticks) with the following exact keys:
      - destination (string or null)
      - arrivalConstraintTime (string, HH:MM format or null)
      - travelDate (string, YYYY-MM-DD or descriptive like "Tomorrow", or null)
      
      User Message: "${userMessage}"
    `;
    const response = await aiClient.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
    try {
      const jsonText = response.text().replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
      return JSON.parse(jsonText);
    } catch(e) {
      return { destination: null, arrivalConstraintTime: null, travelDate: null };
    }
  }

  async processPlanner(userMessage) {
    const intent = await this.extractPlannerIntent(userMessage);
    const searchParams = { destination: intent.destination, travelDate: intent.travelDate };
    
    let allOptions = [];
    allOptions.push(...(await trainService.searchTrains(searchParams)).map(t => ({ ...t.toJSON(), type: 'Train' })));
    allOptions.push(...(await busService.searchBuses(searchParams)).map(b => ({ ...b.toJSON(), type: 'Bus' })));
    allOptions.push(...(await flightService.searchFlights(searchParams)).map(f => ({ ...f.toJSON(), type: 'Flight' })));
    
    const prompt = `
      You are an AI Travel Planner.
      User Intent: ${JSON.stringify(intent)}
      Available Options: ${JSON.stringify(allOptions)}
      
      Find the best option that matches the user's arrival constraint (${intent.arrivalConstraintTime}) and recommend it. 
      Generate a short, human-friendly response (e.g. "Flight AI101 reaches Bangalore at 8:30 AM and is the best option.").
      No markdown, plain text only.
    `;
    const response = await aiClient.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
    return response.text();
  }

  async processCompare(source, destination) {
    const searchParams = { source, destination };
    
    let allOptions = [];
    allOptions.push(...(await trainService.searchTrains(searchParams)).map(t => ({ ...t.toJSON(), type: 'Train' })));
    allOptions.push(...(await busService.searchBuses(searchParams)).map(b => ({ ...b.toJSON(), type: 'Bus' })));
    allOptions.push(...(await flightService.searchFlights(searchParams)).map(f => ({ ...f.toJSON(), type: 'Flight' })));
    
    let cheapest = null;
    let fastest = null;
    let recommended = null;

    if (allOptions.length > 0) {
      cheapest = [...allOptions].sort((a, b) => Number(a.price) - Number(b.price))[0];
      fastest = [...allOptions].sort((a, b) => Number(a.duration) - Number(b.duration))[0];
      recommended = [...allOptions].sort((a, b) => (Number(a.price) * Number(a.duration)) - (Number(b.price) * Number(b.duration)))[0];
    }
    
    const prompt = `
      You are an AI Fare Comparer.
      Source: ${source}, Destination: ${destination}
      Cheapest: ${JSON.stringify(cheapest)}
      Fastest: ${JSON.stringify(fastest)}
      Recommended: ${JSON.stringify(recommended)}
      
      Generate a human-friendly explanation comparing these options. 
      No markdown, plain text only.
    `;
    const response = await aiClient.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
    
    return {
      cheapest,
      fastest,
      recommended,
      explanation: response.text()
    };
  }
}

module.exports = new AIService();
