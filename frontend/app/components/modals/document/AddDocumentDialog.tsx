// AddDocumentDialog.tsx
import React, { useState, useRef } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField } from '@mui/material';
import type { UploadedDocument, ViewType} from '~/types/documentTypes';
import { useAppSelector, useAppDispatch } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { registerSnackbarItems } from '~/store/slices/snackbarSlice';
import type { SnackbarItem } from '~/types/snackbarTypes';

interface AddDocumentDialogProps {
	open: boolean;
	onClose: () => void;
	onSave: (document: UploadedDocument) => void;
	view: ViewType;
}

function AddDocumentDialog({ open, onClose, onSave, view }: AddDocumentDialogProps) {
	const [name, setName] = useState('');
	const [file, setFile] = useState<File | null>(null);
	const [data, setData] = useState<string | null>(null);
	const [aspectRatio, setAspectRatio] = useState<number | undefined>(undefined);
	const [error, setError] = useState<string | null>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const trip = useAppSelector(selectTrip)!;
	const userId = useAppSelector(selectUserProfile)!._id;
	const dispatch = useAppDispatch();

	const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
		const selectedFile = event.target.files?.[0];
		if (!selectedFile) return;
		if (selectedFile.size > 2 * 1024 * 1024) {
			setError('File size must be less than 2 MB');
			return;
		}

		setError(null);
		setFile(selectedFile);
		setName(selectedFile.name.split('.')[0]);

		const reader = new FileReader();
		reader.onloadend = () => {
			setData(reader.result as string);

			if (selectedFile.type.startsWith("image/")) {
				// Calculate aspect ratio for images
				const img = new Image();
				img.onload = () => setAspectRatio(img.width / img.height);
				img.src = reader.result as string;
			} else if (selectedFile.type === 'application/pdf') {
				setAspectRatio(1);
			}
		};
		reader.readAsDataURL(selectedFile);
	};

	const handleSave = () => {
		if (error) return;

		if (file && name.trim() && data) {
			const newDocument: UploadedDocument = {
				name: name.trim(),
				trip_id: trip?._id,
				user_id: userId,
				type: file.type,
				kind: view,
				aspectRatio: aspectRatio,
				data: data
			};
			
			// Show success snackbar
			const successSnackbar: SnackbarItem = {
				id: '',
				type: 'success',
				title: 'Document Added',
				message: `"${name.trim()}" has been added to ${view === 'Personal' ? 'personal' : 'shared'} documents`,
				icon: '📄',
				timeout: 4
			};
			dispatch(registerSnackbarItems([successSnackbar]));
			
			onSave(newDocument);
			handleClose();
		}
	};

	const handleClose = () => {
		setFile(null);
		setName('');
		setData(null);
		onClose();
	};

	return (
		<Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth
		slotProps={{
			paper: {
				className: '!rounded-3xl'
			}
		}}>
			<DialogTitle>Add New Document</DialogTitle>
			<DialogContent>
				<div className="flex gap-6 mt-4">
					{/* Left side - Preview */}
					<div className="w-1/2 flex-column items-center">
						<div className="w-full h-[400px] bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
							{data ? (
								<Preview data={data} file={file}/>
							) : (
								<div className="text-gray-400 text-center">
									<p>No file selected</p>
									<p className="text-sm">Supported formats: PNG, JPG, JPEG, PDF</p>
									{/**TODO support pdf, word and other common types*/}
								</div>
							)}
						</div>
					</div>

					{/* Right side - Upload controls */}
					<div className="w-1/2 flex-column gap-4">
						<input type="file" ref={fileInputRef} onChange={handleFileSelect} accept=".png,.jpg,.jpeg,.pdf" className="hidden" />
						<Button variant="contained" onClick={() => fileInputRef.current?.click()} fullWidth>
							Select File
						</Button>
						<TextField label="Document Name" value={name} onChange={(e) => setName(e.target.value)} fullWidth required />
						{file && (
							<div className="text-sm text-gray-600">
								File: {file.name}
								<br />
								Size: {(file.size / 1024 / 1024).toFixed(2)} MB
							</div>
						)}
						{error && <div className="text-red-500 text-sm">{error}</div>}
					</div>
				</div>
			</DialogContent>
			<DialogActions>
				<Button onClick={handleClose}>Cancel</Button>
				<Button onClick={handleSave} variant="contained" disabled={!file || !name.trim()}>
					Save
				</Button>
			</DialogActions>
		</Dialog>
	);
}


interface PreviewProps {
	data: string;
	file: File | null;
}


function Preview({data, file}: PreviewProps) {

	return (
		<>
			{file && (isPDF(file) ? (
				<iframe src={data} className="w-full h-full" />
			) : (
				<img src={data} alt="Preview" className="max-w-full max-h-full object-contain" />
			))}
		</>
	);
}

const isPDF = (file: File | null): boolean => {
	if (!file || !file.type) return false;

	// Check for common PDF MIME types
	const pdfMimeTypes = [
		'application/pdf',
		'application/x-pdf',
		'application/acrobat',
		'application/vnd.pdf'
	];

	return pdfMimeTypes.some(mimeType => file.type.toLowerCase() === mimeType);
};


export default AddDocumentDialog;