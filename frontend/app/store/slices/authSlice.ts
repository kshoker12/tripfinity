import {createAsyncThunk, createSlice} from "@reduxjs/toolkit";
import  {AxiosError } from "axios";
import api from "~/api/axios";
import {socketManager} from "~/lib/socket";

const initialState = {
    user: undefined,
    isLoading: false,
};

interface registrationFormData {
    name: string,
    username: string,
    email: string,
    password: string
}

interface loginFormData {
    email: string;
    password: string;
}

export const signUp = createAsyncThunk('auth/signUp', async (formData: registrationFormData, thunkAPI) => {
    try {
        const response = await api.post("/auth/register", formData);
        if (response.status !== 201) return thunkAPI.rejectWithValue('Unexpected Response from server');

        //TODO don't save to local storage
        localStorage.setItem('accessToken', response.data.token);
        socketManager.connect();
        return thunkAPI.fulfillWithValue(response.data.user);
    } catch (err: any) {
        if (!(err instanceof AxiosError)) return thunkAPI.rejectWithValue(err.response?.data?.errors || err.message);

        const error = (err as AxiosError);
        const response = error.response;
        if (!response) return thunkAPI.rejectWithValue(error.message || "Axios error");

        if (response.status >= 400 && response.status < 600)
            { // @ts-ignore
                return thunkAPI.rejectWithValue(response.data.error || 'Request failed');
            }

        return thunkAPI.rejectWithValue('Unexpected Response from server');
    }
});

export const login = createAsyncThunk('auth/log.in', async (formData: loginFormData, thunkAPI) => {
    try {
        const response = await api.post("/auth/login", formData);
        console.log(response.data.error);
        if (response.status !== 200) return thunkAPI.rejectWithValue('Unexpected Response from server');

        //TODO don't save to local storage
        localStorage.setItem('accessToken', response.data.token);
        socketManager.connect();
        return thunkAPI.fulfillWithValue(response.data.user);
    } catch (err: any) {
        if (!(err instanceof AxiosError)) return thunkAPI.rejectWithValue(err.response?.data?.errors || err.message);

        const error = (err as AxiosError);
        const response = error.response;
        if (!response) return thunkAPI.rejectWithValue(error.message || "Axios error");

        if (response.status >= 400 && response.status < 600)
            { // @ts-ignore
                return thunkAPI.rejectWithValue(response.data.error || 'Request failed');
            }

        return thunkAPI.rejectWithValue('Unexpected Response from server');
    }
});

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder
            .addCase(signUp.pending, state => {
                state.isLoading = true;
            }).addCase(signUp.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload;
            }).addCase(signUp.rejected, (state) => {
                state.isLoading = false;
            }).addCase(login.pending, state => {
                state.isLoading = true;
            }).addCase(login.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload;
            }).addCase(login.rejected, (state) => {
                state.isLoading = false;
            });
    }
});

export default authSlice.reducer;
