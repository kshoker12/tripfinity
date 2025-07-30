import type { Request, Response } from 'express';
import Router from './Router';
import type APIRouter from './APIRouter';
import { StatusCodes } from 'http-status-codes';
import Document from '../models/DocumentDrawer/DocumentMetadata';
import DocumentData from "../models/DocumentDrawer/DocumentData";

export default class DocumentRouter extends Router {
	public constructor(parentRouter: APIRouter, path: string) {
		super(parentRouter, path);

		this.get('/data/:id', this.getDocumentDisplayData);
		this.get('/', this.getTripDocuments);
	}

	private async getTripDocuments(request: Request, response: Response) {
		try {
			// console.log('Getting documents...');
			// const documents = await Document.aggregate([
			// 	{
			// 		'$addFields': {
			// 			bsonSize: {
			// 				'$bsonSize': '$$ROOT'
			// 			}
			// 		}
			// 	},
			// 	{
			// 		'$project': {
			// 			_id: 1,
			// 			name: 1,
			// 			type: 1,
			// 			kind: 1,
			// 			bsonSize: {
			// 				'$bsonSize': '$$ROOT'
			// 			}
			// 		}
			// 	}, {
			// 		'$sort': {
			// 			'bsonSize': -1
			// 		}
			// 	},
			// 	{
			// 		'$limit': 100
			// 	}
			// ],
			// 	{allowDiskUse:true}
			// );
			//
			//
			// response.status(StatusCodes.OK).json({ documents });

			response.sendStatus(StatusCodes.NOT_IMPLEMENTED);
		} catch (error) {
			console.error('Error fetching documents:', error);
			response
				.status(StatusCodes.INTERNAL_SERVER_ERROR)
				.json({ error: (error as Error).message });
		}
	}

	/**
	 * Retrieves Display data from DocumentData db
	 * @param request
	 * @param response
	 * @private
	 */
	private async getDocumentDisplayData(request: Request, response: Response) {
		//TODO: add check to ensure that document is owned by requesting person
		try {
			const documentId = request.params.id;
			const data = await DocumentData.findById(documentId);

			if (data) response.json(data);
			else      response.status(StatusCodes.NOT_FOUND).json({error: 'No such document exists.'});

		} catch (error) {
			console.error('Error fetching document data:', error);
			response.sendStatus(StatusCodes.INTERNAL_SERVER_ERROR)
		}
	}
}
