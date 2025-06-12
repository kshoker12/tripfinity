import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectUsers } from '~/store/selectors/appSelectors';
// import users from '../../../data/user.json';
import calculatedPaymentOwed from '../../../data/calculatedPaymentOwed2.json';
import ButtonGroup from "~/components/ButtonGroup";
import TextAvatar from "~/components/TextAvatar";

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
