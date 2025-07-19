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


