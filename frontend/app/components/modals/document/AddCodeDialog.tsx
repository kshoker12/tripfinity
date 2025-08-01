import React, {useEffect, useState} from 'react';
import { useAppDispatch } from '~/store/hooks';
import { registerSnackbarItems } from '~/store/slices/snackbarSlice';
import type { SnackbarItem } from '~/types/snackbarTypes';

interface AddCodeDialogProps {
	open: boolean;
	onClose: () => void;
	onSave: (code: string, name: string) => void;
}

function AddCodeDialog({ open, onClose, onSave }: AddCodeDialogProps) {
	const [code, setCode] = useState('');
	const [name, setName] = useState('');
	const dispatch = useAppDispatch();

	const handleSave = () => {
		if (code.trim() && name.trim()) {
			// Show success snackbar
			const successSnackbar: SnackbarItem = {
				id: '',
				type: 'success',
				title: 'Code Added',
				message: `"${name.trim()}" has been added successfully`,
				icon: '🔑',
				timeout: 4
			};
			dispatch(registerSnackbarItems([successSnackbar]));
			
			onSave(code, name);
			setCode('');
			setName('');
			onClose();
		}
	};

	const handleClose = () => {
		setCode('');
		setName('');
		onClose();
	};



	if (!open) return null;

	return (
		<>
			{/* Backdrop */}
			<div 
				className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm transition-opacity duration-300"
				onClick={handleClose}
			/>
			
			{/* Modal */}
			<div className="fixed inset-0 z-50 flex items-center justify-center p-4 py-8 pointer-events-none">
				<div className="w-full max-w-2xl">
					{/* Custom styled modal container */}
					<div className="bg-white rounded-3xl panel-shadow overflow-hidden pointer-events-auto">
						{/* Modern Header */}
						<div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-sage to-emerald-700 text-white">
							<div className="flex items-center space-x-2">
								<div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center">
									<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
										<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
										<circle cx="12" cy="16" r="1"></circle>
										<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
									</svg>
								</div>
								<div>
									<h1 className="font-semibold text-sm">Add New Code</h1>
									<p className="text-xs text-white/80 leading-none">Save codes and access information</p>
								</div>
							</div>
							<button
								onClick={handleClose}
								className="w-6 h-6 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors duration-200 flex items-center justify-center"
							>
								<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
									 fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"
									 strokeLinejoin="round">
									<line x1="18" y1="6" x2="6" y2="18"></line>
									<line x1="6" y1="6" x2="18" y2="18"></line>
								</svg>
							</button>
						</div>

						{/* Content */}
						<div className="p-6">
							<div className="flex-column gap-6">
								{/* Code Name Input */}
								<div className="flex-column gap-2">
									<label className="text-sm font-medium text-gray-700">Code Name</label>
									<input
										type="text"
										value={name}
										onChange={(e) => setName(e.target.value)}
										placeholder="e.g., WiFi Password, Door Code, etc."
										className="w-full h-12 px-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sage/50 focus:border-sage transition-colors"
										required
									/>
								</div>

								{/* Code Input */}
								<div className="flex-column gap-2">
									<label className="text-sm font-medium text-gray-700">Code</label>
									<textarea
										value={code}
										onChange={(e) => setCode(e.target.value)}
										placeholder="Enter the code or access information..."
										className="w-full h-32 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sage/50 focus:border-sage transition-colors resize-none"
										autoFocus
										required
									/>
								</div>
							</div>

							{/* Action Buttons */}
							<div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
								<button
									onClick={handleClose}
									className="px-6 py-3 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors duration-200"
								>
									Cancel
								</button>
								<button
									onClick={handleSave}
									disabled={!code.trim() || !name.trim()}
									className="px-6 py-3 bg-gradient-to-r from-sage to-emerald-700 hover:from-sage/90 hover:to-emerald-700/90 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all duration-200 shadow-sm hover:shadow-md"
								>
									Save Code
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}

export default AddCodeDialog;
