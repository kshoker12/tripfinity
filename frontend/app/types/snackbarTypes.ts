export type SnackbarItemType = 'neutral' | 'success' | 'error' | 'warning';

export interface SnackbarItem {
    id: string;
    type: SnackbarItemType;
    title?: string;
    message?: string;
    icon?: string;
    closeReason?: 'timeout' | 'manual';
    timeout?: number;
}

export const defaultSnackbarTitles: Record<SnackbarItemType, string> = {
    'neutral': "Message",
    'success': "Success!",
    'error': "Error",
    'warning': "Warning"
};

export const defaultSnackbarMessages: Record<SnackbarItemType, string> = {
    'neutral': "You have a new message!",
    'success': "The operation was successful!",
    'error': "An error has occurred.",
    'warning': "Warning"
};

export const defaultSnackbarIcons: Record<SnackbarItemType, string> = {
    'neutral': "✉️",
    'success': "✅",
    'error': "❌",
    'warning': "⚠️"
};

export const defaultSnackbarBackgroundColors: Record<SnackbarItemType, string> = {
    'neutral': "#f5f5f5",
    'success': "#e8f5e9",
    'error': "#ffebee",
    'warning': "#fff8e1"
};

export interface SnackbarState {
    itemStack: string[];
    items: Record<string, SnackbarItem>;
}
