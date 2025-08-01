import type { Request, Response } from 'express';
import Router from './Router';
import type APIRouter from './APIRouter';
import Message from '../models/Chat/Message';
import { StatusCodes } from 'http-status-codes';
import OpenAI from 'openai';

export default class LLMRouter extends Router {
    private client: OpenAI;
    private model: string;

	public constructor(parentRouter: APIRouter, path: string) {
		super(parentRouter, path);
        this.client = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY!
        });
        this.model = 'gpt-4.1-nano';

		this.post('/', this.postQuery);

        // Streaming route (used for chatbot)
        this.post('/stream', this.streamChatResponse);

        // Streaming trip recommendation route (fast mode)
        this.post('/trip-recommendation/stream', this.streamTripRecommendation);

        // Activity recommendations route
        this.post('/activity-recommendations', this.getActivityRecommendations);
        
        // Streaming activity recommendations route
        this.post('/activity-recommendations/stream', this.streamActivityRecommendations);
	}

    /**
     * @description Streams chat response from OpenAI while preserving context
     * @param request.body.messages Full chat history [{ role, content }, ...]
     */
    private async streamChatResponse(request: Request, response: Response) {
        try {
        const { messages } = request.body;

        if (!Array.isArray(messages)) {
            return response.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid messages format.' });
        }

        response.setHeader('Content-Type', 'text/event-stream');
        response.setHeader('Cache-Control', 'no-cache');
        response.setHeader('Connection', 'keep-alive');

        const stream = await this.client.chat.completions.create({
            model: this.model,
            messages,
            temperature: 0.7,
            stream: true,
        });

        for await (const chunk of stream) {
            const token = chunk.choices[0]?.delta?.content || '';
            response.write(`data: ${JSON.stringify({ content: token })}\n\n`);
          }

        response.write(`event: done\ndata: [DONE]\n\n`);
        response.end();

        } catch (err: unknown) {
        console.error('Streaming error:', err);
        response.write(`event: error\ndata: ${(err as Error).message}\n\n`);
        response.end();
        }
    }

    /**
     * @description Get activity recommendations based on trip context and current activities
     * @param request Body includes trip details, current activities, and preferences
     * @param response Activity recommendations from OpenAI
     */
    private async getActivityRecommendations(request: Request, response: Response) {
        try {
            const { 
                tripName,
                tripDescription,
                startDate,
                endDate,
                destination,
                currentActivities,
                numberOfPeople,
                preferences,
                budget
            } = request.body;

            // Validate required fields
            if (!tripName || !destination) {
                return response
                    .status(StatusCodes.BAD_REQUEST)
                    .json({ error: 'Trip name and destination are required.' });
            }

            // Build current activities string
            let currentActivitiesString = 'No activities planned yet.';
            if (currentActivities && Array.isArray(currentActivities) && currentActivities.length > 0) {
                currentActivitiesString = currentActivities.map((activity: any) => 
                    `- ${activity.title} (${activity.type})${activity.time ? ` at ${activity.time}` : ''}${activity.notes ? ` - ${activity.notes}` : ''}`
                ).join('\n');
            }

            // Build date string
            const dateString = (startDate && endDate) 
                ? `${startDate} to ${endDate}` 
                : 'Dates not specified';

            // Build preferences string
            const preferencesString = preferences || 'No specific preferences provided';

            // Build budget string
            const budgetString = budget ? `Budget: $${budget}` : 'Budget: Flexible';

            const prompt = `You are a travel expert providing personalized activity recommendations for a specific trip. Based on the following trip information, suggest exactly 5 diverse and engaging activities that would complement the existing itinerary.

Trip Information:
- Name: ${tripName}
- Destination: ${destination}
- Dates: ${dateString}
- Description: ${tripDescription || 'No description provided'}
- Number of people: ${numberOfPeople || 'Not specified'}
- ${budgetString}
- Preferences: ${preferencesString}

Current Activities:
${currentActivitiesString}

IMPORTANT: Provide exactly 5 recommendations in this EXACT JSON format. Each recommendation must include all required fields:

[
  {
    "id": "1",
    "title": "Activity Name",
    "type": "attraction|food|shopping|excursion|transportation|accommodation",
    "description": "2-3 sentence description of the activity",
    "estimatedDuration": "X hours or X-X hours",
    "estimatedCost": "$X per person or Varies",
    "location": "Specific location/address",
    "bestTime": "Morning/Afternoon/Evening (X AM - X PM)",
    "notes": "Optional helpful tips or important information"
  }
]

Guidelines:
- Choose activities that complement existing ones (avoid duplicates)
- Consider the destination's unique attractions and culture
- Include a mix of activity types (attractions, food, shopping, etc.)
- Provide realistic durations and costs
- Suggest specific locations when possible
- Include practical tips in notes
- Ensure activities are suitable for the group size and budget
- Make recommendations specific to the destination`;

            const completion = await this.client.chat.completions.create({
                model: this.model,
                messages: [
                    {
                        role: 'system',
                        content: `You are a knowledgeable travel advisor specializing in activity recommendations. Always respond with valid JSON in the exact format specified. Include exactly 5 recommendations with all required fields.`
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 2000
            });

            const recommendationsText = completion.choices[0]?.message?.content || '[]';
            
            // Parse the JSON response
            let recommendations;
            try {
                recommendations = JSON.parse(recommendationsText);
                
                // Validate the structure
                if (!Array.isArray(recommendations) || recommendations.length !== 5) {
                    throw new Error('Invalid response format: expected array of 5 recommendations');
                }
                
                // Validate each recommendation has required fields
                recommendations.forEach((rec: any, index: number) => {
                    const requiredFields = ['id', 'title', 'type', 'description', 'estimatedDuration'];
                    requiredFields.forEach(field => {
                        if (!rec[field]) {
                            throw new Error(`Recommendation ${index + 1} missing required field: ${field}`);
                        }
                    });
                });
                
            } catch (parseError) {
                console.error('Error parsing recommendations:', parseError);
                return response
                    .status(StatusCodes.INTERNAL_SERVER_ERROR)
                    .json({ error: 'Failed to generate valid recommendations. Please try again.' });
            }

            response
                .status(StatusCodes.OK)
                .json({ 
                    recommendations,
                    tripContext: {
                        name: tripName,
                        destination,
                        dateString,
                        currentActivitiesCount: currentActivities?.length || 0
                    }
                });

        } catch (err: unknown) {
            console.error('Error generating activity recommendations:', err);
            response
                .status(StatusCodes.INTERNAL_SERVER_ERROR)
                .json({ error: (err as Error).message });
        }
    }

    /**
     * @description Streams trip recommendation response from OpenAI for faster user feedback
     */
    private async streamTripRecommendation(request: Request, response: Response) {
        try {        
            const { 
                maxPricePerPerson, 
                startingLocations, 
                numberOfPeople, 
                numberOfRecommendations,
                startDate, 
                endDate, 
                customPreferences, 
                tripHistory,
                maxWordsPerRecommendation
            } = request.body;

            // Validation logic (same as original)
            const numRecommendations = numberOfRecommendations && numberOfRecommendations.trim() !== '' 
                ? parseInt(numberOfRecommendations) 
                : 3;
            
            if (isNaN(numRecommendations) || numRecommendations < 1 || numRecommendations > 10) {
                return response
                    .status(StatusCodes.BAD_REQUEST)
                    .json({ error: 'Number of recommendations must be a valid number between 1 and 10.' });
            }
            
            if (startDate && endDate) {
                const startDateObj = new Date(startDate);
                const endDateObj = new Date(endDate);
                
                if (startDateObj > endDateObj) {
                    return response
                        .status(StatusCodes.BAD_REQUEST)
                        .json({ error: 'Start date cannot be after end date.' });
                }
            }

            // Build context strings
            let historyString = '';
            if (tripHistory && tripHistory.length > 0) {
                historyString = tripHistory.map((trip: any) => 
                    `${trip.name} (${trip.startDate} to ${trip.endDate}, ${trip.numberOfPeople} people)`
                ).join(', ');
            }

            const locationsString = startingLocations && startingLocations.length > 0 
                ? startingLocations.join(', ') 
                : 'Flexible starting location';

            const dateString = (startDate && endDate) 
                ? `${startDate} to ${endDate}` 
                : 'Select the dates (optional)';

            const wordLimit = maxWordsPerRecommendation || 120; // Reduced for faster generation
            
            const prompt = `You are a travel expert providing personalized trip recommendations. Based on the following information, suggest exactly ${numRecommendations} specific travel destinations with concise details:

Budget per person: ${maxPricePerPerson ? `$${maxPricePerPerson}` : 'Budget flexible'}
Starting location(s): ${locationsString}
Travel dates: ${dateString}
Number of people: ${numberOfPeople || 'Not specified'}
Custom preferences: ${customPreferences || 'No specific preferences provided'}
Previous travel history: ${historyString || 'No previous travel history provided'}

IMPORTANT: Keep each recommendation to approximately ${wordLimit} words or less for consistent formatting.

Please provide recommendations in this EXACT markdown format for each destination:

## **[Trip Name]**

**📍 Destination:** [City, Country]

**✈️ Description:** [2-3 sentences about what makes this destination special]

**🎯 Why chosen:** [1-2 sentences explaining why this fits their preferences and budget]

**💰 Estimated cost:** $[amount] per person

---

Keep each recommendation concise but compelling (max ${wordLimit} words each). Focus on practical information and clear reasons for the recommendation. Use proper markdown formatting with headers, bold text, and separators.`;

            // Set up streaming response
            response.setHeader('Content-Type', 'text/event-stream');
            response.setHeader('Cache-Control', 'no-cache');
            response.setHeader('Connection', 'keep-alive');

            const stream = await this.client.chat.completions.create({
                model: 'gpt-4o-mini', // Good balance of speed, quality, and cost
                messages: [
                    {
                        role: 'system',
                        content: `You are a knowledgeable travel advisor. Provide exactly the number of recommendations requested in the specified format. Be concise but informative. Keep each recommendation to approximately ${wordLimit} words or less for consistent card formatting.`
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.7,
                stream: true
            });

            for await (const chunk of stream) {
                const content = chunk.choices[0]?.delta?.content || '';
                if (content) {
                    response.write(`data: ${JSON.stringify({ content })}\n\n`);
                }
            }

            response.write('data: [DONE]\n\n');
            response.end();

        } catch (err: unknown) {
            console.error('Error streaming trip recommendation:', err);
            response.write(`data: ${JSON.stringify({ error: (err as Error).message })}\n\n`);
            response.end();
        }
    }

    /**
     * @description Streams activity recommendations response from OpenAI for faster user feedback
     */
    private async streamActivityRecommendations(request: Request, response: Response) {
        try {
            const { 
                tripName,
                tripDescription,
                startDate,
                endDate,
                destination,
                currentActivities,
                numberOfPeople,
                preferences,
                budget,
                numberOfRecommendations = 3
            } = request.body;

            // Validate required fields
            if (!tripName || !destination) {
                return response
                    .status(StatusCodes.BAD_REQUEST)
                    .json({ error: 'Trip name and destination are required.' });
            }

            // Build current activities string
            let currentActivitiesString = 'No activities planned yet.';
            if (currentActivities && Array.isArray(currentActivities) && currentActivities.length > 0) {
                currentActivitiesString = currentActivities.map((activity: any) => 
                    `- ${activity.title} (${activity.type})${activity.time ? ` at ${activity.time}` : ''}${activity.notes ? ` - ${activity.notes}` : ''}`
                ).join('\n');
            }

            // Build date string
            const dateString = (startDate && endDate) 
                ? `${startDate} to ${endDate}` 
                : 'Dates not specified';

            // Build preferences string
            const preferencesString = preferences || 'No specific preferences provided';

            // Build budget string
            const budgetString = budget ? `Budget: $${budget}` : 'Budget: Flexible';

            const prompt = `You are a travel expert providing personalized activity recommendations for a specific trip. Based on the following trip information, suggest exactly ${numberOfRecommendations} diverse and engaging activities that would complement the existing itinerary.

Trip Information:
- Name: ${tripName}
- Destination: ${destination}
- Dates: ${dateString}
- Description: ${tripDescription || 'No description provided'}
- Number of people: ${numberOfPeople || 'Not specified'}
- ${budgetString}
- Preferences: ${preferencesString}

Current Activities:
${currentActivitiesString}

IMPORTANT: Provide exactly ${numberOfRecommendations} recommendations in this EXACT markdown format. Each recommendation must be separated by "---":

## **[Activity Name]**

**🎯 Type:** [attraction|food|shopping|excursion|transportation|accommodation]

**📝 Description:** [2-3 sentence description of the activity]

**⏱️ Duration:** [X hours or X-X hours]

**💰 Cost:** [$X per person or Varies]

**📍 Location:** [Specific location/address]

**🌅 Best Time:** [Morning/Afternoon/Evening (X AM - X PM)]

**💡 Notes:** [Optional helpful tips or important information]

---

Guidelines:
- Choose activities that complement existing ones (avoid duplicates)
- Consider the destination's unique attractions and culture
- Include a mix of activity types (attractions, food, shopping, etc.)
- Provide realistic durations and costs
- Suggest specific locations when possible
- Include practical tips in notes
- Ensure activities are suitable for the group size and budget
- Make recommendations specific to the destination
- Use proper markdown formatting with headers, bold text, and separators`;

            // Set up streaming response
            response.setHeader('Content-Type', 'text/event-stream');
            response.setHeader('Cache-Control', 'no-cache');
            response.setHeader('Connection', 'keep-alive');

            const stream = await this.client.chat.completions.create({
                model: 'gpt-4o-mini', // Good balance of speed, quality, and cost
                messages: [
                    {
                        role: 'system',
                        content: `You are a knowledgeable travel advisor specializing in activity recommendations. Always respond with valid markdown in the exact format specified. Include exactly ${numberOfRecommendations} recommendations separated by "---".`
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.7,
                stream: true
            });

            for await (const chunk of stream) {
                const content = chunk.choices[0]?.delta?.content || '';
                if (content) {
                    console.log('Activity recommendations streaming content:', content);
                    response.write(`data: ${JSON.stringify({ content })}\n\n`);
                }
            }

            response.write('data: [DONE]\n\n');
            response.end();

        } catch (err: unknown) {
            console.error('Error streaming activity recommendations:', err);
            response.write(`data: ${JSON.stringify({ error: (err as Error).message })}\n\n`);
            response.end();
        }
    }

    /**
     * @description Post a query along with context to get LLM generated response 
     * @param request Body includes query and context
     * @param response Response from LLM
     */
    private async postQuery(request: Request, response: Response) {
        try {
            // TODO: Context information generated here
            const { query, context } = request.body;
            const input = `Context: ${context}, Query: ${query}`;
            // Input handling and security 
            const resp = await this.client.responses.create({
                model: this.model,
                input: input,
            });
            
            response
                .status(StatusCodes.CREATED)
                .json(resp.output_text);
        } catch (err: unknown) {
            console.error('Error generating response:', err);
			response
				.status(StatusCodes.INTERNAL_SERVER_ERROR)
				.json({ error: (err as Error).message });
        }
    }
}


