import { useState } from 'react';
import { Box, Button, InputAdornment, InputBase, inputBaseClasses, TextField } from '@mui/material';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectCalculatedPaymentsOwed, selectUsers } from '~/store/selectors/appSelectors';
import type { User } from '~/types/appTypes';
import ButtonGroup from '~/components/shared/ButtonGroup';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PrimaryTextButton from '~/components/shared/PrimaryTextButton';
import { addTransaction, initTransaction, setCalculatedPaymentsOwed } from '~/store/slices/budgetSlice';
import type { Transaction } from '~/types/budgetTypes';

interface PaymentLogEditorProps {
	onClose: () => void;
}

function PaymentLogEditor({ onClose }: PaymentLogEditorProps) {
	const activeUser = useAppSelector(selectActiveUser);
	const users = useAppSelector(selectUsers);
	const dispatch = useAppDispatch();
	const existingDebts = useAppSelector(selectCalculatedPaymentsOwed);

	const othersInGroup: User[] = [];

	users.map((user) => {
		if (user._id !== activeUser) {
			othersInGroup.push(user);
		}
	});

	const people: Record<string, string> = {};
	for (const user of othersInGroup) {
		people[user.firstName] = user._id;
	}

	const methodsOfPayment = {
		Venmo: 'venmo',
		'E-transfer': 'e-transfer',
		Cash: 'cash',
		Zelle: 'zelle',
		Other: 'other',
	};

	const [personPaid, setPersonPaid] = useState(othersInGroup.length ? people[othersInGroup[0].firstName] : '');
	const [paymentMethod, setPaymentMethod] = useState(methodsOfPayment['Venmo']);
	const [amount, setAmount] = useState<string>('');
	console.log(activeUser);
	console.log(personPaid);
	const handleSubmit = () => {
		const parsedAmount = parseFloat(amount);

		const newTransaction = {
			sender_id: activeUser,
			receiver_id: personPaid,
			amount: parsedAmount,
			method: paymentMethod,
			date: new Date().toISOString(),
		};
		dispatch(initTransaction(newTransaction));
		const updatedDebts = [...existingDebts];
		const remainingDebts = updatedDebts.filter((d) => !((d.sender_id === activeUser && d.receiver_id === personPaid) || (d.sender_id === personPaid && d.receiver_id === activeUser)));

		let net = 0;
		for (const d of updatedDebts) {
			if (d.sender_id === activeUser && d.receiver_id === personPaid) {
				net -= d.amount;
			} else if (d.sender_id === personPaid && d.receiver_id === activeUser) {
				net += d.amount;
			}
		}

		net += parsedAmount;

		if (Math.abs(net) > 0.001) {
			const newDebt = net > 0 ? { sender_id: personPaid, receiver_id: activeUser, amount: net } : { sender_id: activeUser, receiver_id: personPaid, amount: -net };
			remainingDebts.push(newDebt);
		}

		dispatch(setCalculatedPaymentsOwed(remainingDebts));
		setPersonPaid(othersInGroup.length ? people[othersInGroup[0].firstName] : '');
		setPaymentMethod(methodsOfPayment['Venmo']);
		setAmount('');
		onClose();
	};

	return (
		<div className="flex-column justify-between h-full">
			<div className="flex-column gap-4 text-lg whitespace-nowrap">
				<div className="flex-column gap-1">
					<h1 className="font-bold text-2xl">Log Payment</h1>
					<p>Log a payment made to another group member.</p>
				</div>
				<div className="flex-column gap-1.5">
					<p>Select who you paid:</p>
					<div className="flex-column gap-5 h-10">
						<ButtonGroup singleSelection allowEmptySelection={false} titles={people} selectedItems={[personPaid]} setSelectedItems={(items) => setPersonPaid(items[0])} />
					</div>
				</div>
				<div className="flex-column gap-1.5">
					<p>Select method of payment used:</p>
					<div className="flex-column gap-5 h-10">
						<ButtonGroup singleSelection allowEmptySelection={false} titles={methodsOfPayment} selectedItems={[paymentMethod]} setSelectedItems={(items) => setPaymentMethod(items[0])} />
					</div>
				</div>
				<div className="flex-column gap-1.5">
					<p>Enter an amount:</p>
					<div
						className={`flex gap-2.5 items-center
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
			<div className="flex h-12">
				<PrimaryTextButton onClick={handleSubmit} text="Submit Record of Payment" />
			</div>
		</div>
	);
}

export default PaymentLogEditor;
