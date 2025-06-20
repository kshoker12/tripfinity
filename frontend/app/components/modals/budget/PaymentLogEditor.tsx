import { useState } from 'react';
import { Box, Button, InputAdornment, InputBase, inputBaseClasses, TextField } from '@mui/material';
import users from '../../../data/user2.json';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectCalculatedPaymentsOwed } from '~/store/selectors/appSelectors';
import type { User } from '~/types/appTypes';
import ButtonGroup from '~/components/ButtonGroup';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PrimaryTextButton from '~/components/PrimaryTextButton';
import { addTransaction, setCalculatedPaymentsOwed } from '~/store/slices/budgetSlice';

interface PaymentLogEditorProps {
	onClose: () => void;
}

function PaymentLogEditor({ onClose} : PaymentLogEditorProps) {
	const activeUser = useAppSelector(selectActiveUser);

	const dispatch = useAppDispatch();
	const existingDebts = useAppSelector(selectCalculatedPaymentsOwed);

	const othersInGroup: User[] = [];

	users.map((user) => {
		if (user.id !== activeUser) {
			othersInGroup.push(user);
		}
	});

	const people: Record<string, number> = {};
	for (const user of othersInGroup) {
		people[user.firstname] = user.id;
	}

	const methodsOfPayment = {
		Venmo: 'venmo',
		'E-transfer': 'e-transfer',
		Cash: 'cash',
		Zelle: 'zelle',
		Other: 'other',
	};

	const [personPaid, setPersonPaid] = useState(0);
	const [paymentMethod, setPaymentMethod] = useState('');
	const [amount, setAmount] = useState<string>('');

	const handleSubmit = () => {

		const parsedAmount = parseFloat(amount);

		const newTransaction = {
			senderId: activeUser,
			receiverId: personPaid,
			amount: parsedAmount,
			method: paymentMethod,
			date: new Date().toISOString(),
		};

		dispatch(addTransaction([newTransaction]));
		const updatedDebts = [...existingDebts];
		const remainingDebts = updatedDebts.filter(
			(d) =>
				!(
					(d.senderId === activeUser && d.receiverId === personPaid) ||
					(d.senderId === personPaid && d.receiverId === activeUser)
				)
		);

		let net = 0;
		for (const d of updatedDebts) {
			if (d.senderId === activeUser && d.receiverId === personPaid) {
				net -= d.amount;
			} else if (d.senderId === personPaid && d.receiverId === activeUser) {
				net += d.amount;
			}
		}

		net += parsedAmount;

		if (Math.abs(net) > 0.001) {
			const newDebt =
				net > 0
					? { senderId: personPaid, receiverId: activeUser, amount: net }
					: { senderId: activeUser, receiverId: personPaid, amount: -net };
			remainingDebts.push(newDebt);
		}

		dispatch(setCalculatedPaymentsOwed(remainingDebts));
		setPersonPaid(0);
		setPaymentMethod('');
		setAmount('');
		onClose();
	};

	return (
		<div className="flex flex-col justify-between h-full">
			<div className="flex flex-col gap-4 text-lg whitespace-nowrap">
				<div className="flex flex-col gap-1">
					<h1 className="font-bold text-2xl">Log Payment</h1>
					<p>Log a payment made to another group member.</p>
				</div>
				<div className="flex flex-col gap-1.5">
					<p>Select who you paid:</p>
					<div className="flex flex-col gap-5 h-10">
						<ButtonGroup titles={people} selectedItems={personPaid} setSelectedItems={(items) => setPersonPaid(items[0])} />
					</div>
				</div>
				<div className="flex flex-col gap-1.5">
					<p>Select method of payment used:</p>
					<div className="flex flex-col gap-5 h-10">
						<ButtonGroup titles={methodsOfPayment} selectedItems={paymentMethod} setSelectedItems={(items) => setPaymentMethod(items[0])} />
					</div>
				</div>
				<div className="flex flex-col gap-1.5">
					<p>Enter an amount:</p>
					<div
						className={`flex flex-row gap-2.5 items-center
                            size-full px-3 py-2
                            bg-white rounded-4xl control-shadow`}
					>
						<AttachMoneyIcon color="inherit" />
						<InputBase
							placeholder="3.14"
							value={amount}
							onChange={(event) => setAmount(event.target.value)}
							sx={{
								width: '100%',
								fontSize: '1rem',
								[`& .${inputBaseClasses.input}`]: {
									paddingBottom: 0.4,
								},
							}}
						/>
					</div>
				</div>
			</div>
			<div className="flex flex-row h-12">
				<PrimaryTextButton onClick={handleSubmit} text="Submit Record of Payment" />
			</div>
		</div>
	);
}

export default PaymentLogEditor;
