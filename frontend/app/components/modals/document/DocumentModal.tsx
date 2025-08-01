import React, { useState } from 'react';
import DrawerView from './DrawerView';
import { ViewType } from '~/types/documentTypes';
import { FileText } from 'lucide-react';

export default function DocumentModal() {
	const [buttonSelected, setButtonSelected] = useState(ViewType.Shared);

	return (
		<div className="flex flex-col bg-gradient-to-br from-white via-sage/5 to-light-sage/10 w-full h-full rounded-xl border border-gray-100 overflow-hidden">
			{/* Modern Header */}
			<div className="flex items-center justify-start space-x-10 p-6 bg-gradient-to-r from-sage to-emerald-700 text-white shadow-sm">
				<div className="flex items-center space-x-4">
					<div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
						<FileText className="w-5 h-5" />
					</div>
					<div>
						<h1 className="font-bold text-xl sm:text-2xl lg:text-3xl">Document Drawer</h1>
						<p className="text-sm text-white/80 mt-1">Manage your trip documents and codes</p>
					</div>
				</div>

				{/* Custom Segmented Control */}
				<div className="flex bg-white/10 rounded-lg p-1">
					<button
						onClick={() => setButtonSelected(ViewType.Shared)}
						className={`px-6 py-2 rounded-md font-medium text-sm transition-all duration-200 ${
							buttonSelected === ViewType.Shared
								? 'bg-white text-sage shadow-sm'
								: 'text-white/80 hover:text-white hover:bg-white/5'
						}`}
					>
						Shared
					</button>
					<button
						onClick={() => setButtonSelected(ViewType.Personal)}
						className={`px-6 py-2 rounded-md font-medium text-sm transition-all duration-200 ${
							buttonSelected === ViewType.Personal
								? 'bg-white text-sage shadow-sm'
								: 'text-white/80 hover:text-white hover:bg-white/5'
						}`}
					>
						Personal
					</button>
				</div>
			</div>

			{/* Content Area */}
			<div className="flex-1 overflow-hidden">
				<DrawerView type={buttonSelected} />
			</div>
		</div>
	);
}
