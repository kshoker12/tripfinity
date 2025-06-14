import React from 'react';
import type { ViewType } from '~/components/modals/DocumentModal/DocumentModal';
import { useAppSelector } from '~/store/hooks';
import { selectPersonalDocuments, selectSharedDocuments } from '~/store/selectors/documentSelectors';
import type { VaultDocument } from '~/types/documentTypes';

interface DocumentsViewProps {
	view: ViewType;
}

function Documents({ view }: DocumentsViewProps) {
	const addDocument = () => {
		//TODO open dialog to upload document
	};

	const documents = view ? useAppSelector(selectPersonalDocuments) : useAppSelector(selectSharedDocuments);

	return (
		<>
			<h1 className="font-sans font-bold text-white">Documents</h1>
			<div className="flex flex-wrap w-full h-full gap-3">
				{/** TODO: Change document size dynamically */}
				{documents.map((document) => (
					<Document document={document} width={150} height={100} />
				))}

				{/*Add new document button*/}
				<div className="flex flex-col w-[150px] h-[200px] min-h-[100px] bg-gray-600 rounded-xl hover:bg-gray-700 cursor-pointer items-center justify-center">
					<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
						<line x1="12" y1="5" x2="12" y2="19"></line>
						<line x1="5" y1="12" x2="19" y2="12"></line>
					</svg>
				</div>
			</div>
		</>
	);
}

interface DocumentProps {
	document: VaultDocument;
	width: number;
	height: number;
}

/** Individual Document to be shown in Documents section **/
function Document({ document, width, height }: DocumentProps) {
	//TODO Render preview, name, filesize, etc.
	//TODO on click, should expand preview to a larger view with more options on side
	return (
		<div className="flex min-w-[150px] min-h-[100px] bg-gray-400 rounded-xl cursor-pointer" style={{ width: `${width}px`, height: `${height}px` }}>
			<p></p>
		</div>
	);
}

export default Documents;
