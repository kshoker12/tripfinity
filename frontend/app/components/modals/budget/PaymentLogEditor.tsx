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

	const handleSubmit = () => {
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
		dispatch(initTransaction(newTransaction));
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
	};

	return (
		<div className="flex-column justify-between h-full">
			<div className="flex-column gap-3 sm:gap-4 text-sm sm:text-base lg:text-lg">
				<div className="flex-column gap-1">
					<h1 className="font-bold text-lg sm:text-xl lg:text-2xl">Log Payment</h1>
					<p>Log a payment made to another group member.</p>
				</div>
				<div className="flex-column gap-1 sm:gap-1.5">
					<p>Select who you paid:</p>
					<div className="flex-column gap-3 sm:gap-5 h-8 sm:h-10">
						<ButtonGroup titles={people}
							singleSelection
							selectedItems={[personPaid]}
							setSelectedItems={(items) => setPersonPaid(items[0])}
						/>
					</div>
				</div>
				<div className="flex-column gap-1 sm:gap-1.5">
					<p>Select method of payment used:</p>
					<div className="flex-column gap-3 sm:gap-5 h-8 sm:h-10">
						<ButtonGroup titles={PaymentMethod}
							singleSelection
							selectedItems={[paymentMethod]}
							setSelectedItems={(items) => setPaymentMethod(items[0])}
						/>
					</div>
				</div>
				<div className="flex-column gap-1 sm:gap-1.5">
					<p>Enter an amount:</p>
					<div
						className={`flex gap-2 sm:gap-2.5 items-center
                            size-full px-2 sm:px-3 py-2
                            bg-white rounded-2xl sm:rounded-4xl control-shadow`}
					>
						<AttachMoneyIcon color="inherit" className="text-lg sm:text-xl" />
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
								fontSize: '0.875rem',
								'@media (min-width: 640px)': {
									fontSize: '1rem',
								},
								[`& .${inputBaseClasses.input}`]: {
									paddingBottom: 0.4,
								},
							}}
						/>
					</div>
					{error && (
						<p className="text-red-500 text-xs sm:text-sm">{error}</p>
					)}
				</div>
			</div>
			<div className="flex h-10 sm:h-12">
				<PrimaryTextButton text="Submit Record of Payment"
					onClick={handleSubmit} />
			</div>
		</div>
	);
}

export default PaymentLogEditor;
