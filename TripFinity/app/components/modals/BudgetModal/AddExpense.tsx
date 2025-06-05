import { Button, InputAdornment, TextField } from '@mui/material';
import { useState } from 'react';

function AddExpense(props) {
	const { pageTitle } = props;

	const [owesYou, setOwesYou] = useState(true);
	const [amount, setAmount] = useState('');
	const [splitType, setSplitType] = useState('');

	const examplePeopleOweYou = [
		{ name: 'Lionel Messi', firstName: 'Lionel', lastName: 'Messi' },
		{ name: 'JT Miller', firstName: 'JT', lastName: 'Miller' },
	];
	const examplePeopleYouOwe = [
		{ name: 'John Lennon', firstName: 'John', lastName: 'Lennon' },
		{ name: 'Elton John', firstName: 'Elton', lastName: 'John' },
	];

	const handleSubmit = () => {
		console.log(splitType, amount);
	};

	return (
		<div className="flex flex-col space-y-4">
			<div className="inline-block border rounded-2xl py-4 px-4 self-start">Enter amount to be split amoungst group members</div>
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
			<div className="inline-block border rounded-2xl py-4 px-4 self-start">How would you like to split the expense</div>
			<div>
				<Button
					variant={splitType === 'even' ? 'contained' : 'outlined'}
					onClick={() => {
						setSplitType('even');
					}}
					sx={{
						borderRadius: '1.5rem',
						px: 4,
						py: 1.5,
						width: 'fit-content',
						textTransform: 'none',
						borderColor: 'gray.400',
					}}
				>
					Even
				</Button>
				<Button
					variant={splitType === 'custom' ? 'contained' : 'outlined'}
					onClick={() => {
						setSplitType('custom');
					}}
					sx={{
						borderRadius: '1.5rem',
						px: 4,
						py: 1.5,
						width: 'fit-content',
						textTransform: 'none',
						borderColor: 'gray.400',
					}}
				>
					Custom
				</Button>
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
	);
}

export default AddExpense;
