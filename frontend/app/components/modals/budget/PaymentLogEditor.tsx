import { useState } from 'react';
import { Box, Button, InputAdornment, InputBase, inputBaseClasses, TextField } from '@mui/material';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectCalculatedPaymentsOwed } from '~/store/selectors/budgetSelectors';
import ButtonGroup from '~/components/shared/ButtonGroup';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PrimaryTextButton from '~/components/shared/PrimaryTextButton';
import { addTransaction, initTransaction, setCalculatedPaymentsOwed } from '~/store/slices/budgetSlice';
import type { Transaction } from '~/types/budgetTypes';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { registerSnackbarItems } from '~/store/slices/snackbarSlice';
import type { SnackbarItem } from '~/types/snackbarTypes';

const formatNumber = (num: number): string => {
	return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const removeCommas = (val: string): string => {
	return val.replace(/,/g, '');
};

interface PaymentLogEditorProps {
	onClose: () => void;
}

enum PaymentMethod {
	Venmo = "Venmo",
	ETransfer = "E-transfer",
	Cash = "Cash",
	Zelle = "Zelle",
	Other = "Other",
}

function PaymentLogEditor({ onClose }: PaymentLogEditorProps) {
	const dispatch = useAppDispatch();
	const trip = useAppSelector(selectTrip)!;
	const activeUserId = useAppSelector(selectUserProfile)!._id;
	const existingDebts = useAppSelector(selectCalculatedPaymentsOwed);
	const [error, setError] = useState<string | null>(null);

	const othersInGroup = trip.members.filter((member) => member._id !== activeUserId);

	const people: Record<string, string> = {};
	for (const user of othersInGroup) {
		people[user.firstName] = user._id;
	}

	const [personPaid, setPersonPaid] = useState(othersInGroup.length ? people[othersInGroup[0].firstName] : '');
	const [paymentMethod, setPaymentMethod] = useState(PaymentMethod.Venmo);
	const [amount, setAmount] = useState<string>('');
	const [displayAmount, setDisplayAmount] = useState<string>('');

	const handleAmountChange = (value: string) => {
		const cleanValue = removeCommas(value);
		if (cleanValue === '' || /^\d*\.?\d{0,2}$/.test(cleanValue)) {
			if (error !== null) setError(null);
			setAmount(cleanValue);
			setDisplayAmount(value);
		}
	};

	const handleAmountBlur = () => {
		if (amount && !isNaN(parseFloat(amount))) {
			setDisplayAmount(formatNumber(parseFloat(amount)));
		}
	};

	const handleSubmit = async () => {
		const parsedAmount = parseFloat(amount);
		if (isNaN(parsedAmount) || parsedAmount <= 0) {
			setError('Must enter a valid positive amount');
			return;
		}

		const newTransaction = {
			sender_id: activeUserId,
			receiver_id: personPaid,
			amount: parsedAmount,
			method: paymentMethod,
			date: new Date().toISOString(),
		};
		
		try {
			await dispatch(initTransaction(newTransaction)).unwrap();
			
			// Show success snackbar
			const successSnackbar: SnackbarItem = {
				id: '',
				type: 'success',
				title: 'Payment Logged',
				message: `Payment of $${formatNumber(parsedAmount)} to ${othersInGroup.find(m => m._id === personPaid)?.firstName} has been recorded`,
				icon: '💳',
				timeout: 4
			};
			dispatch(registerSnackbarItems([successSnackbar]));
			
			const updatedDebts = [...existingDebts];
			const remainingDebts = updatedDebts.filter((d) => !((d.sender_id === activeUserId && d.receiver_id === personPaid) || (d.sender_id === personPaid && d.receiver_id === activeUserId)));

			let net = 0;
			for (const d of updatedDebts) {
				if (d.sender_id === activeUserId && d.receiver_id === personPaid) {
					net -= d.amount;
				} else if (d.sender_id === personPaid && d.receiver_id === activeUserId) {
					net += d.amount;
				}
			}

			net += parsedAmount;

			// TODO: payment amount should ideally be calculated with decimal.js, not with primitive number type

			if (Math.abs(net) > 0.001) {
				const newDebt = net > 0 ? { sender_id: personPaid, receiver_id: activeUserId, amount: net } : { sender_id: activeUserId, receiver_id: personPaid, amount: -net };
				remainingDebts.push(newDebt);
			}

			dispatch(setCalculatedPaymentsOwed(remainingDebts));
			setPersonPaid(othersInGroup.length ? people[othersInGroup[0].firstName] : '');
			setPaymentMethod(PaymentMethod.Venmo);
			setAmount('');
			setDisplayAmount('');
			onClose();
		} catch (error) {
			// Show error snackbar
			const errorSnackbar: SnackbarItem = {
				id: '',
				type: 'error',
				title: 'Failed to Log Payment',
				message: 'Unable to record payment. Please try again.',
				icon: '❌',
				timeout: 5
			};
			dispatch(registerSnackbarItems([errorSnackbar]));
		}
	};

	return (
		<Box display="flex" flexDirection="column" height="100%" minHeight="0">
			{/* Header: Title stays fixed */}
			<Box px={2} pb={1} mt={3} flexShrink={0}>
				<h1 className="font-bold text-2xl">Log Payment</h1>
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
				<p>Log a payment made to another group member.</p>
				
				{/* Disclaimer about payment permanence */}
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
						<strong>Important:</strong> Payments cannot be deleted or edited once they have been made. 
						Please double-check all details before submitting.
					</p>
				</Box>
				
				<Box className="flex-column gap-1.5">
					<p>Select who you paid:</p>
					<Box className="flex-column gap-5 h-10">
						<ButtonGroup titles={people}
							singleSelection
							selectedItems={[personPaid]}
							setSelectedItems={(items) => setPersonPaid(items[0])}
						/>
					</Box>
				</Box>
				
				<Box className="flex-column gap-1.5">
					<p>Select method of payment used:</p>
					<Box className="flex-column gap-5 h-10">
						<ButtonGroup titles={PaymentMethod}
							singleSelection
							selectedItems={[paymentMethod]}
							setSelectedItems={(items) => setPaymentMethod(items[0])}
						/>
					</Box>
				</Box>
				
				<Box className="flex-column gap-1.5">
					<p>Enter an amount:</p>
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
							onChange={(event) => handleAmountChange(event.target.value)}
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
					{error && (
						<Box mb={2}>
							<p className="text-red-500 text-sm">{error}</p>
						</Box>
					)}
				</Box>

				{/* Submit button */}
				<Box mb={2}>
					<div className="flex h-12">
						<PrimaryTextButton text="Submit Record of Payment"
							onClick={handleSubmit} />
					</div>
				</Box>
			</Box>
		</Box>
	);
}

export default PaymentLogEditor;
