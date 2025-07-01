import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function AddTripModal({
	onClose,
	onSubmit,
	newTrip,
	setNewTrip,
}: {
	onClose: () => void;
	onSubmit: () => void;
	newTrip: {
		name: string;
		startDate: string;
		endDate: string;
		description: string;
		members?: string[]; // assuming user IDs or emails
	};
	setNewTrip: React.Dispatch<
		React.SetStateAction<{
			name: string;
			startDate: string;
			endDate: string;
			description: string;
			members?: string[];
		}>
	>;
}) {
	const [memberInput, setMemberInput] = useState('');

	const addMember = () => {
		const trimmed = memberInput.trim();
		if (trimmed && !newTrip.members?.includes(trimmed)) {
			setNewTrip({
				...newTrip,
				members: [...(newTrip.members ?? []), trimmed],
			});
		}
		setMemberInput('');
	};

	const removeMember = (user: string) => {
		setNewTrip({
			...newTrip,
			members: (newTrip.members ?? []).filter((m) => m !== user),
		});
	};

	return (
		<AnimatePresence>
			<motion.div
				className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center"
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				exit={{ opacity: 0 }}
			>
				<motion.div
					className="bg-white rounded-3xl p-6 w-full max-w-md control-shadow"
					initial={{ scale: 0.95, opacity: 0 }}
					animate={{ scale: 1, opacity: 1 }}
					exit={{ scale: 0.95, opacity: 0 }}
					transition={{ type: 'spring', duration: 0.4 }}
				>
					<h2 className="text-2xl font-bold mb-4">Add a New Trip</h2>
					<div className="flex flex-col gap-4">
						<input
							type="text"
							placeholder="Trip Name"
							value={newTrip.name}
							onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })}
							className="border rounded-md p-2"
						/>
						<input
							type="date"
							value={newTrip.startDate}
							onChange={(e) => setNewTrip({ ...newTrip, startDate: e.target.value })}
							className="border rounded-md p-2"
						/>
						<input
							type="date"
							value={newTrip.endDate}
							onChange={(e) => setNewTrip({ ...newTrip, endDate: e.target.value })}
							className="border rounded-md p-2"
						/>
						<textarea
							placeholder="Description"
							value={newTrip.description}
							onChange={(e) => setNewTrip({ ...newTrip, description: e.target.value })}
							className="border rounded-md p-2"
						/>

						<div className="border rounded-md p-2">
							<label className="block font-semibold mb-1">Add Members (username or email)</label>
							<div className="flex gap-2">
								<input
									type="text"
									value={memberInput}
									onChange={(e) => setMemberInput(e.target.value)}
									className="flex-1 border rounded-md p-2"
								/>
								<button
									onClick={addMember}
									className="px-3 py-1 bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition"
								>
									Add
								</button>
							</div>
							<div className="mt-2 flex flex-wrap gap-2">
								{newTrip.members?.map((user) => (
									<span
										key={user}
										className="bg-gray-200 px-3 py-1 rounded-full flex items-center gap-2"
									>
										{user}
										<button
											onClick={() => removeMember(user)}
											className="text-red-500 hover:text-red-700"
										>
											×
										</button>
									</span>
								))}
							</div>
						</div>
					</div>

					<div className="flex justify-end gap-3 mt-6">
						<button
							onClick={onClose}
							className="px-4 py-2 rounded-2xl bg-gray-200 text-gray-800 hover:bg-gray-300 transition"
						>
							Cancel
						</button>
						<button
							onClick={onSubmit}
							className="px-4 py-2 rounded-2xl bg-green-100 text-green-800 hover:bg-green-200 transition"
						>
							Add Trip
						</button>
					</div>
				</motion.div>
			</motion.div>
		</AnimatePresence>
	);
}