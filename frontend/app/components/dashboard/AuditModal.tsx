import React, { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { fetchAuditLogs, fetchModuleAuditLogs } from '~/store/slices/auditSlice';
import { selectAuditLogs, selectAuditLoading, selectAuditError, selectAuditPagination } from '~/store/selectors/auditSelectors';
import { selectTrip } from '~/store/selectors/appSelectors';
import { AuditActionType } from '~/types/auditTypes';
import MaterialIcon from '../shared/MaterialIcon';
import TextAvatar from '../shared/TextAvatar';
import { formatDistanceToNow } from 'date-fns';
import { useOutsideClick } from '~/utils/hooks';

const MODULE_ICONS: Record<string, string> = {
	itinerary: 'event',
	budget: 'account_balance_wallet',
	chat: 'chat',
	gallery: 'photo_library',
	map: 'map',
	document: 'description',
};

const ACTION_COLORS: Record<AuditActionType, string> = {
	[AuditActionType.ADD]: 'text-green-600 bg-green-50 border-green-200',
	[AuditActionType.EDIT]: 'text-blue-600 bg-blue-50 border-blue-200',
	[AuditActionType.DELETE]: 'text-red-600 bg-red-50 border-red-200',
};

const ACTION_ICONS: Record<AuditActionType, string> = {
	[AuditActionType.ADD]: 'add_circle',
	[AuditActionType.EDIT]: 'edit',
	[AuditActionType.DELETE]: 'delete',
};

interface AuditModalProps {
	isOpen: boolean;
	onClose: () => void;
}

export default function AuditModal({ isOpen, onClose }: AuditModalProps) {
	const dispatch = useAppDispatch();
	const trip = useAppSelector(selectTrip);
	const auditLogs = useAppSelector(selectAuditLogs);
	const loading = useAppSelector(selectAuditLoading);
	const error = useAppSelector(selectAuditError);
	const pagination = useAppSelector(selectAuditPagination);
	const auditModalRef = useRef<HTMLDivElement>(null);
	const contentScrollRef = useRef<HTMLDivElement>(null);
	
	useOutsideClick(() => onClose(), [auditModalRef]);
	
	const [selectedModule, setSelectedModule] = useState<string>('all');
	const [currentPage, setCurrentPage] = useState(1);
	const [showAllForModule, setShowAllForModule] = useState(false);

	// Fetch audit logs
	const fetchLogs = (page: number = 1) => {
		if (!trip?._id) return;
		
		if (selectedModule === 'all') {
			dispatch(fetchAuditLogs({ 
				tripId: trip._id, 
				page, 
				limit: 20 
			}));
		} else {
			dispatch(fetchModuleAuditLogs({ 
				tripId: trip._id, 
				module: selectedModule, 
				limit: 20 
			}));
		}
	};

	// Initial fetch when modal opens
	useEffect(() => {
		if (isOpen && trip?._id) {
			setCurrentPage(1);
			fetchLogs(1);
		}
	}, [isOpen, trip?._id]);

	// Handle module change
	const handleModuleChange = (module: string) => {
		setSelectedModule(module);
		setCurrentPage(1);
		setShowAllForModule(false); // Reset show all state when switching modules
		if (trip?._id) {
			if (module === 'all') {
				dispatch(fetchAuditLogs({ tripId: trip._id, page: 1, limit: 20 }));
			} else {
				dispatch(fetchModuleAuditLogs({ tripId: trip._id, module, limit: 20 }));
			}
		}
		
		// Reset scroll to top when switching tabs
		if (contentScrollRef.current) {
			contentScrollRef.current.scrollTop = 0;
		}
	};

	// Handle page change
	const handlePageChange = (newPage: number) => {
		if (selectedModule === 'all' && trip?._id && newPage >= 1) {
			setCurrentPage(newPage);
			dispatch(fetchAuditLogs({ tripId: trip._id, page: newPage, limit: 20 }));
			
			// Reset scroll to top when switching pages
			if (contentScrollRef.current) {
				contentScrollRef.current.scrollTop = 0;
			}
		}
	};

	// Handle showing all logs for a specific module
	const handleShowAllForModule = () => {
		if (trip?._id && selectedModule !== 'all') {
			setShowAllForModule(true);
			// Fetch all logs for this module (no limit)
			dispatch(fetchModuleAuditLogs({ tripId: trip._id, module: selectedModule, limit: 1000 }));
			
			// Reset scroll to top
			if (contentScrollRef.current) {
				contentScrollRef.current.scrollTop = 0;
			}
		}
	};

	const modules = [
		{ id: 'all', name: 'All Activities', icon: 'history' },
		{ id: 'itinerary', name: 'Itinerary', icon: 'event' },
		{ id: 'budget', name: 'Budget', icon: 'account_balance_wallet' },
		{ id: 'chat', name: 'Chat', icon: 'chat' },
		{ id: 'gallery', name: 'Gallery', icon: 'photo_library' },
		{ id: 'map', name: 'Map', icon: 'map' },
		{ id: 'document', name: 'Documents', icon: 'description' },
	];

	if (!trip) return null;

	return (
		<>
			{/* Backdrop */}
			{isOpen && (
				<div
					className="fixed inset-0 z-40 bg-black opacity-10 backdrop-blur-2xl transition-opacity duration-300"
					onClick={onClose}
					style={{ zIndex: 1000 }}
				/>
			)}
			
			{/* Modal */}
			{isOpen && (
				<div className="fixed inset-0 flex items-center justify-center p-4" style={{ zIndex: 1000 }}>
					<div ref={auditModalRef} className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col">
						{/* Header */}
						<div className="flex items-center justify-between p-6 border-b border-gray-200">
							<div className="flex items-center space-x-4">
								<div className="w-12 h-12 bg-gradient-to-r from-sage to-emerald-700 rounded-xl flex items-center justify-center">
									<MaterialIcon id="history" extraStyles="text-white text-xl" />
								</div>
								<div>
									<h2 className="text-2xl font-bold text-gray-900">Activity History</h2>
								</div>
							</div>
							<button
								onClick={onClose}
								className="w-10 h-10 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors duration-200 flex items-center justify-center"
							>
								<MaterialIcon id="close" />
							</button>
						</div>

						{/* Module Filter */}
						<div className="p-6 border-b border-gray-200">
							<div className="flex flex-wrap gap-2">
								{modules.map((module) => (
									<button
										key={module.id}
										onClick={() => handleModuleChange(module.id)}
										className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
											selectedModule === module.id
												? 'bg-sage text-white shadow-sm'
												: 'bg-gray-100 text-gray-600 hover:bg-gray-200'
										}`}
									>
										<MaterialIcon id={module.icon} extraStyles="text-sm" />
										{module.name}
									</button>
								))}
							</div>
						</div>

						{/* Content */}
						<div className="flex-1 overflow-hidden p-6">
							{loading ? (
								<div className="flex items-center justify-center h-full">
									<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sage"></div>
								</div>
							) : error ? (
								<div className="flex items-center justify-center h-full text-red-600">
									<MaterialIcon id="error" extraStyles="mr-2" />
									{error}
								</div>
							) : auditLogs.length === 0 ? (
								<div className="flex flex-col items-center justify-center h-full text-gray-500">
									<MaterialIcon id="history" extraStyles="text-6xl mb-4 opacity-50" />
									<p className="text-lg font-medium">No activity history yet</p>
									<p className="text-sm">Activities will appear here as team members make changes</p>
								</div>
							) : (
								<div ref={contentScrollRef} className="space-y-4 overflow-y-auto h-full pr-2">
									{auditLogs.map((log) => (
										<div
											key={log._id}
											className="bg-gray-50 rounded-xl border border-gray-200 p-4 hover:shadow-sm transition-shadow duration-200"
										>
											<div className="flex items-start gap-4">
												{/* User Avatar */}
												<TextAvatar
													text={`${log.user_id.firstName.charAt(0)}${log.user_id.lastName.charAt(0)}`}
													color="bg-gray-200"
													additionalStyle="scale-90"
												/>
												
												<div className="flex-1 min-w-0">
													{/* Header */}
													<div className="flex items-center gap-2 mb-2">
														<span className="font-semibold text-gray-900">
															{log.user_id.firstName} {log.user_id.lastName}
														</span>
														<span className="text-gray-400">•</span>
														<span className="text-sm text-gray-500">
															{formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
														</span>
													</div>
													
													{/* Action Badge */}
													<div className="flex items-center gap-2 mb-3">
														<span
															className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${ACTION_COLORS[log.action_type]}`}
														>
															<MaterialIcon id={ACTION_ICONS[log.action_type]} extraStyles="text-sm" />
															{log.action_type.charAt(0).toUpperCase() + log.action_type.slice(1)}
														</span>
														<span className="text-gray-500">in</span>
														<span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-gray-200 text-gray-700">
															<MaterialIcon id={MODULE_ICONS[log.module] || 'extension'} extraStyles="text-sm" />
															{log.module.charAt(0).toUpperCase() + log.module.slice(1)}
														</span>
													</div>
													
													{/* Description */}
													<p className="text-gray-700 leading-relaxed">
														{log.description}
													</p>
												</div>
											</div>
										</div>
									))}
								</div>
							)}
						</div>

						{/* Pagination - Only show for "all" module */}
						{selectedModule === 'all' && pagination && pagination.totalPages > 1 && (
							<div className="flex items-center justify-between p-6 border-t border-gray-200">
								<button
									onClick={() => handlePageChange(currentPage - 1)}
									disabled={currentPage <= 1}
									className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg hover:bg-gray-100 transition-colors"
								>
									<MaterialIcon id="chevron_left" />
									Previous
								</button>
								
								<span className="text-gray-600">
									Page {currentPage} of {pagination.totalPages}
								</span>
								
								<button
									onClick={() => handlePageChange(currentPage + 1)}
									disabled={currentPage >= pagination.totalPages}
									className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg hover:bg-gray-100 transition-colors"
								>
									Next
									<MaterialIcon id="chevron_right" />
								</button>
							</div>
						)}

						{/* Show All button - Only show for non-"all" modules when not already showing all */}
						{selectedModule !== 'all' && !showAllForModule && auditLogs.length > 0 && (
							<div className="flex items-center justify-center p-6 border-t border-gray-200">
								<button
									onClick={handleShowAllForModule}
									className="flex items-center gap-2 px-6 py-3 bg-sage hover:bg-emerald-700 text-white rounded-lg transition-colors font-medium"
								>
									<MaterialIcon id="visibility" />
									Show All {selectedModule.charAt(0).toUpperCase() + selectedModule.slice(1)} Activities
								</button>
							</div>
						)}
					</div>
				</div>
			)}
		</>
	);
} 