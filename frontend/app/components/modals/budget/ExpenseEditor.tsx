import { Box, InputAdornment, InputBase, inputBaseClasses, TextField } from '@mui/material';
import { useState } from 'react';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import ButtonGroup from '~/components/shared/ButtonGroup';
import PrimaryTextButton from '~/components/shared/PrimaryTextButton';
import { initGroupExpense } from '~/store/slices/budgetSlice';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { selectTrip } from '~/store/selectors/appSelectors';
import { registerSnackbarItems } from '~/store/slices/snackbarSlice';
import type { SnackbarItem } from '~/types/snackbarTypes';

const formatNumber = (num: number): string => {
	return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const removeCommas = (val: string): string => {
	return val.replace(/,/g, '');
};

enum SplitType {
	Equal = 'Equal',
	Custom = 'Custom',
}

interface ExpenseEditorProps {
	onClose: () => void;
}

export default function ExpenseEditor({ onClose }: ExpenseEditorProps) {
	const dispatch = useAppDispatch();
	const trip = useAppSelector(selectTrip)!;
	const activeUser = useAppSelector(selectUserProfile)!._id;

	const [amount, setAmount] = useState('');
	const [displayAmount, setDisplayAmount] = useState('');
	const [description, setDescription] = useState('');
	const [splitType, setSplitType] = useState<SplitType>(SplitType.Equal);
	const memberIds = trip.members.map(m => m._id);
	const [customAmounts, setCustomAmounts] = useState<Record<string, string>>(
		() => memberIds.reduce((acc, id) => ({ ...acc, [id]: '' }), {})
	);
	const [displayCustomAmounts, setDisplayCustomAmounts] = useState<Record<string, string>>(
		() => memberIds.reduce((acc, id) => ({ ...acc, [id]: '' }), {})
	);

	const [error, setError] = useState<string | null>(null);

	const handleAmountChange = (val: string) => {
		const cleanVal = removeCommas(val);
		if (cleanVal === '' || /^\d*\.?\d{0,2}$/.test(cleanVal)) {
			setAmount(cleanVal);
			setDisplayAmount(val);
		}
	};

	const handleAmountBlur = () => {
		if (amount && !isNaN(parseFloat(amount))) {
			setDisplayAmount(formatNumber(parseFloat(amount)));
		}
	};

	const handleCustomChange = (id: string, val: string) => {
		const cleanVal = removeCommas(val);
		if (cleanVal === '' || /^\d*\.?\d{0,2}$/.test(cleanVal)) {
			setCustomAmounts(prev => ({ ...prev, [id]: cleanVal }));
			setDisplayCustomAmounts(prev => ({ ...prev, [id]: val }));
		}
	};

	const handleCustomBlur = (id: string) => {
		const amount = customAmounts[id];
		if (amount && !isNaN(parseFloat(amount))) {
			setDisplayCustomAmounts(prev => ({ ...prev, [id]: formatNumber(parseFloat(amount)) }));
		}
	};

	const handleSubmit = async () => {
		setError(null);

		if (!description.trim()) {
			setError('Description is required');
			return;
		}

		const cost = parseFloat(amount);
		if (isNaN(cost) || cost <= 0) {
			setError('Must enter a positive amount');
			return;
		}

		if (splitType === SplitType.Custom) {
			const totalCustom = trip.members.reduce(
				(sum, m) => sum + parseFloat(customAmounts[m._id] || '0'),
				0
			);
			if (Math.abs(totalCustom - cost) > 0.001) {
				setError(`Custom splits ($${formatNumber(totalCustom)}) must equal total cost ($${formatNumber(cost)})`);
				return;
			}
		}

		const splits =
			splitType === SplitType.Custom
				? trip.members.map(m => ({
					member_id: m._id,
					amount: parseFloat(customAmounts[m._id] || '0'),
				}))
				: undefined;

		const newGroupExpense = {
			purchase_id: activeUser,
			date: new Date().toISOString(),
			description,
			cost,
			split_type: splitType,
			...(splits && { splits }),
		};
		
		try {
			await dispatch(initGroupExpense(newGroupExpense)).unwrap();
			
			// Show success snackbar
			const successSnackbar: SnackbarItem = {
				id: '',
				type: 'success',
				title: 'Expense Added',
				message: `"${description}" ($${formatNumber(cost)}) has been added to group expenses`,
				icon: '💰',
				timeout: 4
			};
			dispatch(registerSnackbarItems([successSnackbar]));
			
			setAmount('');
			setDisplayAmount('');
			setDescription('');
			setCustomAmounts(memberIds.reduce((acc, id) => ({ ...acc, [id]: '' }), {}));
			setDisplayCustomAmounts(memberIds.reduce((acc, id) => ({ ...acc, [id]: '' }), {}));
			setError(null);
			onClose();
		} catch (error) {
			// Show error snackbar
			const errorSnackbar: SnackbarItem = {
				id: '',
				type: 'error',
				title: 'Failed to Add Expense',
				message: 'Unable to add expense. Please try again.',
				icon: '❌',
				timeout: 5
			};
			dispatch(registerSnackbarItems([errorSnackbar]));
		}
	};

	return (
		<Box display="flex" flexDirection="column" height="100%" minHeight="0">
			{/* Header: Title stays fixed */}
			<Box px={2} pb={1} flexShrink={0} mt={3}>
				<h1 className="font-bold text-2xl">Add Group Expense</h1>
			</Box>

			{/* Scrollable Body */}
			<Box
				flex={1}
				overflow="auto"
				px={2}
				py={1}
				pb={8}
				className="flex-column gap-4 text-lg"
				sx={{ 
					minHeight: 0
				}}
			>
				<p>Enter amount to be split amongst group members.</p>
				
				{/* Disclaimer about expense permanence */}
				<Box 
					className="p-3 rounded-lg border-l-4"
					sx={{ 
						backgroundColor: '#fff3cd',
						borderLeftColor: '#ffc107',
						border: '1px solid #ffeaa7',
						width: 'fit-content',
						maxWidth: '100%'
					}}
				>
					<p className="text-sm font-medium text-gray-800">
						<strong>Important:</strong> Expenses cannot be deleted or edited once they have been made. 
						Please double-check all details before submitting.
					</p>
				</Box>

				<Box
					display="flex"
					alignItems="center"
					gap={2.5}
					className="px-3 py-2 bg-white rounded-4xl control-shadow"
				>
					<AttachMoneyIcon />
					<InputBase
						placeholder="0.00"
						value={displayAmount}
						onChange={e => handleAmountChange(e.target.value)}
						onBlur={handleAmountBlur}
						inputProps={{
							inputMode: 'decimal',
							pattern: '^[\\d,]*\\.?\\d{0,2}$',
						}}
						sx={{
							width: '100%',
							fontSize: '1rem',
							[`& .${inputBaseClasses.input}`]: { paddingBottom: 0.4 },
						}}
					/>
				</Box>

				<Box className="flex-column gap-1.5">
					<p>Select split type:</p>
					<Box className="flex-column gap-5 h-10">
						<ButtonGroup
							titles={SplitType}
							singleSelection
							selectedItems={[splitType]}
							setSelectedItems={items =>
								setSplitType(items[0] as SplitType)
							}
						/>
					</Box>
				</Box>

				{splitType === SplitType.Custom && (
					<Box mt={2} display="flex" flexDirection="column" gap={1}>
						<p>Enter custom share for each person:</p>
						
						{/* Total amount left to allocate box */}
						<Box 
							display="flex" 
							alignItems="center" 
							justifyContent="space-between"
							className="px-3 py-2 bg-blue-50 rounded-2xl border border-blue-200"
							mb={2}
							sx={{ maxWidth: '350px' }}
						>
							<span className="text-blue-700 font-medium">Total amount left to allocate:</span>
							<span className="text-blue-700 font-bold">
								${formatNumber(
									parseFloat(amount || '0') - trip.members.reduce(
										(sum, m) => sum + parseFloat(customAmounts[m._id] || '0'),
										0
									)
								)}
							</span>
						</Box>
						
						{trip.members.map(member => (
					<Box
						key={member._id}
						display="flex"
						alignItems="center"
						gap={3}
					>
						<div
							style={{ 
								width: '140px',
								minWidth: 0,
								overflow: 'hidden',
								textOverflow: 'ellipsis',
								whiteSpace: 'nowrap'
							}}
							title={member.firstName}
						>
							{member.firstName}{member._id === activeUser ? <strong> (You)</strong> : ''}
						</div>
								<TextField
									size="small"
									placeholder="0.00"
									value={displayCustomAmounts[member._id]}
									onChange={e =>
										handleCustomChange(member._id, e.target.value)
									}
									onBlur={() => handleCustomBlur(member._id)}
									inputProps={{
										inputMode: 'decimal',
										pattern: '^[\\d,]*\\.?\\d{0,2}$',
									}}
									InputProps={{
										startAdornment: (
											<InputAdornment position="start">
												<AttachMoneyIcon fontSize="small" />
											</InputAdornment>
										),
									}}
									sx={{ 
										width: '140px'
									}}
								/>
							</Box>
						))}
					</Box>
				)}

				<Box className="flex-column gap-1.5">
					<p>Add a description:</p>
					<textarea
						cols={40}
						rows={5}
						placeholder="Enter a description"
						value={description}
						onChange={e => setDescription(e.target.value)}
						className="h-30 min-h-30 p-3 placeholder:text-gray-400 rounded-3xl control-shadow"
					/>
				</Box>

				{/* Error message */}
				{error && (
					<Box mb={2}>
						<p className="text-red-500 text-sm">{error}</p>
					</Box>
				)}

				{/* Submit button */}
				<Box mb={2}>
					<div className="flex h-12">
						<PrimaryTextButton
							onClick={handleSubmit}
							text="Submit Expense"
						/>
					</div>
				</Box>
			</Box>
		</Box>
	);
}