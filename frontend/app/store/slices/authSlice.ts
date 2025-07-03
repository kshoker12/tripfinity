import {createAsyncThunk, createSlice} from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URI = import.meta.env.VITE_APP_URL as string;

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
        const response = await axios.post(BASE_URI + "/auth/register", { user: formData });
        return response.data.user;
    } catch (err) {
        // @ts-ignore
        return thunkAPI.rejectWithValue(err.response.data.errors);
    }
});

export const login = createAsyncThunk('auth/login', async (formData: loginFormData, thunkAPI) => {
    try {
        const response = await axios.post("http://api.realworld.io/api/users/login", { user: formData });
        return response.data.user;
    } catch (err: any) {
        return thunkAPI.rejectWithValue(err.response?.data?.errors || err.message);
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
