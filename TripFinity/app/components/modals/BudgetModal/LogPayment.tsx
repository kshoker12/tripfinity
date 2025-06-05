import { useState } from 'react';
import { Box, Button, InputAdornment, TextField } from '@mui/material';

function LogPayment(props) {
	const { pageTitle } = props;

	const [owesYou, setOwesYou] = useState(true);
	const [personPaid, setPersonPaid] = useState('');
	const [paymentMethod, setPaymentMethod] = useState('');
	const [amount, setAmount] = useState<string>('');

	const examplePeopleOweYou = [
		{ name: 'Lionel Messi', firstName: 'Lionel', lastName: 'Messi' },
		{ name: 'JT Miller', firstName: 'JT', lastName: 'Miller' },
	];
	const examplePeopleYouOwe = [
		{ name: 'John Lennon', firstName: 'John', lastName: 'Lennon' },
		{ name: 'Elton John', firstName: 'Elton', lastName: 'John' },
	];

	const methodsOfPayment = ['Venmo', 'e-transfer', 'cash', 'Zelle', 'other'];

	const buttonClass = (key: boolean) => {
		return `px-4 py-2 rounded-2xl border border-gray-400 px-4 py-2 cursor-pointer transition ${owesYou === key ? 'bg-gray-400 text white' : 'bg-transparent hover:bg-gray-200'}`;
	};

	const handleSubmit = () => {
		console.log(personPaid, paymentMethod, amount);
		setPersonPaid('');
		setPaymentMethod('');
		setAmount('');
	};

	return (
		<div className="rounded">
			<div className="inline-block border border-gray-400 px-4 py-2 rounded-2xl">Log a payment made to another group member</div>
			<div className="border rounded-2xl px-4 py-2">
				<div className="flex flex-col space-y-4">
					<div className="inline-block border rounded-2xl py-4 px-4 self-start">Select who you paid:</div>
					<Box display="flex" gap={2}>
						{examplePeopleOweYou.map((person) => (
							<Button
								variant={personPaid === person.name ? 'contained' : 'outlined'}
								sx={{ borderRadius: '1.5rem', px: 4, py: 1.5, width: 'fit-content', textTransform: 'none', borderColor: 'gray.400' }}
								onClick={() => {
									setPersonPaid(person.name);
								}}
							>
								{person.name}
							</Button>
						))}
					</Box>
					<div className="inline-block border rounded-2xl py-4 px-4 self-start">Select method of Payment used:</div>
					<Box display="flex" gap={2}>
						{methodsOfPayment.map((payment) => (
							<Button
								variant={paymentMethod === payment ? 'contained' : 'outlined'}
								sx={{ borderRadius: '1.5rem', px: 4, py: 1.5, width: 'fit-content', textTransform: 'none', borderColor: 'gray.400' }}
								onClick={() => {
									setPaymentMethod(payment);
								}}
							>
								{payment}
							</Button>
						))}
					</Box>
					<div>
						<TextField
							placeholder="Enter amount"
							variant="outlined"
							size="medium"
							value={amount}
							onChange={(e) => setAmount(e.target.value)}
							InputProps={{
								startAdornment: <InputAdornment position="start">$</InputAdornment>,
							}}
							sx={{
								borderRadius: '1.5rem',
								'& .MuiOutlinedInput-root': {
									borderRadius: '1.5rem',
								},
							}}
						></TextField>
					</div>
					<Button
						variant="contained"
						sx={{
							borderRadius: '1.5rem',
							px: 4,
							py: 1.5,
							width: 'fit-content',
							textTransform: 'none',
							borderColor: 'gray.400',
						}}
						onClick={handleSubmit}
					>
						Submit Record of Payment
					</Button>
				</div>
			</div>
		</div>
	);
}

export default LogPayment;
