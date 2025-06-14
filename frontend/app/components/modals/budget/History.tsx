import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectUsers } from '~/store/selectors/appSelectors';
// import users from '../../../data/user.json';
import calculatedPaymentOwed from '../../../data/calculatedPaymentOwed2.json';
import ButtonGroup from "~/components/ButtonGroup";
import TextAvatar from "~/components/TextAvatar";
import transactions from '../../../data/transaction2.json';

export default function History() {
	const activeUser = useAppSelector(selectActiveUser);
	// const users = useAppSelector(selectUsers);

	const users = useAppSelector(selectUsers);

	// console.log('activeUser', activeUser);
	// console.log('calculatedPaymentOwed', calculatedPaymentOwed);

	const paymentsOwedToYou: { senderId: number; receiverId: number; amount: number }[] = [
        {
            senderId: 9999,
            receiverId: 8888,
            amount: 3.14,
        }
    ];

	const paymentsYouOwe: { senderId: number; receiverId: number; amount: number }[] = [];

	const personalPaymentHistory: { senderId: number; receiverId: number; amount: number; date: string; method: string }[] = [];

	// console.log('transactions', transactions);

	transactions.map((transaction) => {
		if (transaction.receiverId === activeUser || transaction.senderId === activeUser) {
			personalPaymentHistory.push(transaction);
		}
	});

	calculatedPaymentOwed.map((payment) => {
		if (payment.senderId == activeUser) {
			paymentsYouOwe.push(payment);
		}
		if (payment.receiverId == activeUser) {
			paymentsOwedToYou.push(payment);
		}
	});

	// console.log('paymentsYouOwe', paymentsYouOwe);
	// console.log('paymentsOwedToYou', paymentsOwedToYou);

	const [owesYou, setOwesYou] = useState(true);

	return (
        <div className="grow flex flex-col gap-7 px-10 py-7 rounded-3xl panel-shadow text-xl">
			{personalPaymentHistory.map((payment) => (
				<div className="flex flex-row rounded-4xl control-shadow">
					<div className="flex flex-col w-1/3 items-center justify-center text-lg overflow-hidden">
						<p>{payment.date}</p>
					</div>
					<div className="flex flex-col gap-1 w-full px-6 pt-4 pb-5 bg-light-sage/60 rounded-r-4xl">
						{payment.receiverId === activeUser && (
							<p>
								You paid {payment.receiverId} ${payment.amount} via {payment.method}
							</p>
						)}
						{payment.receiverId !== activeUser && (
							<p>
								{payment.senderId} paid you ${payment.amount} via {payment.method}
							</p>
						)}
					</div>
				</div>
			))}
        </div>
	);
}

// const examplePeopleOweYou = [
// 	{ name: 'Lionel Messi', firstName: 'Lionel', lastName: 'Messi' },
// 	{ name: 'JT Miller', firstName: 'JT', lastName: 'Miller' },
// ];
// const examplePeopleYouOwe = [
// 	{ name: 'John Lennon', firstName: 'John', lastName: 'Lennon' },
// 	{ name: 'Elton John', firstName: 'Elton', lastName: 'John' },
// ];
