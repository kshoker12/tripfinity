import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField } from '@mui/material';
import React, { useState } from 'react';

interface AddCodeDialogProps {
    open: boolean;
    onClose: () => void;
    onSave: (code: string, name: string) => void;
}

function AddCodeDialog({ open, onClose, onSave }: AddCodeDialogProps) {
    const [code, setCode] = useState('');
    const [name, setName] = useState('');

    const handleSave = () => {
        if (code.trim() && name.trim()) {
            onSave(code, name);
            setCode('');
            setName('');
            onClose();
        }
    };

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Add New Code</DialogTitle>
            <DialogContent >
                <div className="flex flex-col gap-4 mt-2 p-4 rounded-xl">
                    <TextField
                        label="Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        fullWidth
                    />
                    <TextField
                        label="Code"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        fullWidth
                        autoFocus
                    />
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