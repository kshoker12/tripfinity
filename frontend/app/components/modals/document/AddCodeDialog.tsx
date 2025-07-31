import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField } from '@mui/material';
import React, { useState } from 'react';
import { useAppDispatch } from '~/store/hooks';
import { registerSnackbarItems } from '~/store/slices/snackbarSlice';
import type { SnackbarItem } from '~/types/snackbarTypes';

interface AddCodeDialogProps {
	open: boolean;
	onClose: () => void;
	onSave: (code: string, name: string) => void;
}

function AddCodeDialog({ open, onClose, onSave }: AddCodeDialogProps) {
	const [code, setCode] = useState('');
	const [name, setName] = useState('');
	const dispatch = useAppDispatch();

	const handleSave = () => {
		if (code.trim() && name.trim()) {
			// Show success snackbar
			const successSnackbar: SnackbarItem = {
				id: '',
				type: 'success',
				title: 'Code Added',
				message: `"${name.trim()}" has been added successfully`,
				icon: '🔑',
				timeout: 4
			};
			dispatch(registerSnackbarItems([successSnackbar]));
			
			onSave(code, name);
			setCode('');
			setName('');
			onClose();
		}
	};

	return (
		<Dialog open={open} onClose={onClose}>
			<DialogTitle>Add New Code</DialogTitle>
			<DialogContent>
				<div className="flex-column gap-4 mt-2 p-4 rounded-xl">
					<TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} fullWidth />
					<TextField label="Code" value={code} onChange={(e) => setCode(e.target.value)} fullWidth autoFocus />
				</div>
			</DialogContent>
			<DialogActions>
				<Button onClick={onClose}>Cancel</Button>
				<Button onClick={handleSave} variant="contained" disabled={!code.trim() || !name.trim()}>
					Save
				</Button>
			</DialogActions>
		</Dialog>
	);
}

export default AddCodeDialog;
