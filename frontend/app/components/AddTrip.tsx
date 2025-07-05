import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { searchUsers } from '~/api/users';
import type { User } from '~/types/userTypes';
import type { TemplateTrip } from '~/types/appTypes';
import type { ReactSetter } from '~/utils/types';
import { useAppSelector } from '~/store/hooks';
import { selectUserProfile } from '~/store/selectors/userSelector';

export type AddTripModalProps = {
	onClose: () => void;
	onSubmit: () => void;
	newTrip: TemplateTrip;
	setNewTrip: ReactSetter<TemplateTrip>;
};

export function AddTripModal({
	onClose,
	onSubmit,
	newTrip,
	setNewTrip,
}: AddTripModalProps) {
	const userProfile = useAppSelector(selectUserProfile)!;

	const [memberInput, setMemberInput] = useState('');
	const [suggestions, setSuggestions] = useState<User[]>([]);

	useEffect(() => {
		const delayDebounce = setTimeout(() => {
			if (memberInput.trim()) {
				searchUsers(memberInput.trim())
					.then(setSuggestions)
					.catch((err) => console.error('Search failed', err));
			} else {
				setSuggestions([]);
			}
		}, 300);
		return () => clearTimeout(delayDebounce);
	}, [memberInput]);

	const addMember = (user: User) => {
		if (!newTrip.members.some((m) => m._id === user._id)) {
			setNewTrip({
				...newTrip,
				members: [...newTrip.members, user],
			});
		}
		setMemberInput('');
		setSuggestions([]);
	};

	const removeMember = (userId: string) => {
		setNewTrip({
			...newTrip,
			members: newTrip.members.filter((m) => m._id !== userId),
		});
	};

	return (
		<AnimatePresence>
			<motion.div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center"
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				exit={{ opacity: 0 }}
			>
				<motion.div className="bg-white rounded-3xl p-6 w-full max-w-md control-shadow"
					initial={{ scale: 0.95, opacity: 0 }}
					animate={{ scale: 1, opacity: 1 }}
					exit={{ scale: 0.95, opacity: 0 }}
					transition={{ type: 'spring', duration: 0.4 }}
				>
					<h2 className="text-2xl font-bold mb-4">Add a New Trip</h2>
					<div className="flex flex-col gap-4">
						<input type="text" placeholder="Trip Name" value={newTrip.name}
							onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })}
							className="border rounded-md p-2"
						/>
						<input type="date" value={newTrip.startDate}
							onChange={(e) => setNewTrip({ ...newTrip, startDate: e.target.value })}
							className="border rounded-md p-2"
						/>
						<input type="date" value={newTrip.endDate}
							onChange={(e) => setNewTrip({ ...newTrip, endDate: e.target.value })}
							className="border rounded-md p-2"
						/>
						<textarea placeholder="Description" value={newTrip.description}
							onChange={(e) => setNewTrip({ ...newTrip, description: e.target.value })}
							className="border rounded-md p-2"
						/>

						<div className="border rounded-md p-2">
							<label className="block font-semibold mb-1">Add Members (name search)</label>
							<input
								type="text"
								value={memberInput}
								onChange={(e) => setMemberInput(e.target.value)}
								className="w-full border rounded-md p-2 mb-2"
								placeholder="Search by first or last name"
							/>

							{suggestions.length > 0 && (
								<ul className="bg-white border rounded-md shadow max-h-40 overflow-y-auto">
									{suggestions.map((user) => (
										<li key={user._id}
											onClick={() => addMember(user)}
											className="flex-row space-x-1 px-3 py-2 hover:bg-gray-100 cursor-pointer"
										>
											<span>{`${user.firstName} ${user.lastName}`}</span>
											<span>{`(@${user.username})`}</span>
										</li>
									))}
								</ul>
							)}

							<div className="mt-2 flex flex-wrap gap-2">
								{newTrip.members.map((member) => (
									<span key={member._id} className="bg-gray-200 px-3 py-1 rounded-full flex items-center gap-2">
										{`${member.firstName} ${member.lastName}`}
										{member._id !== userProfile._id && (
											<button onClick={() => removeMember(member._id)}
												className="text-red-500 hover:text-red-700">
												✗
											</button>
										)}
									</span>
								))}
							</div>
						</div>
					</div>

					<div className="flex justify-end gap-3 mt-6">
						<button className="px-4 py-2 rounded-2xl bg-gray-200 text-gray-800 hover:bg-gray-300 transition"
							onClick={onClose}
						>
							Cancel
						</button>
						<button className="px-4 py-2 rounded-2xl bg-green-100 text-green-800 hover:bg-green-200 transition"
							onClick={onSubmit}
						>
							Add Trip
						</button>
					</div>
				</motion.div>
			</motion.div>
		</AnimatePresence>
	);
}