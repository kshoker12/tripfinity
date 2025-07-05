import {createAsyncThunk, createSlice, type PayloadAction} from "@reduxjs/toolkit";
import { AxiosError } from "axios";
import api from "~/api/axios";
import socketManager from "~/lib/socket";
import { AuthStatus, type LoginFormData, type RegistrationFormData, type UserProfile, type UserState } from "~/types/userTypes";

const initialState: UserState = {
    user: null,
    authStatus: {
        name: AuthStatus.unauthenticated,
        errorMessage: null
    }
};

export const fetchUserProfile = createAsyncThunk<UserProfile>(
    'user/getProfile', async (_, { fulfillWithValue, rejectWithValue }) => {
        try {
            const response = await api.get("/user-profile");
            return fulfillWithValue(response.data as UserProfile);
        } catch (err: any) {
            if (!(err instanceof AxiosError)) {
                return rejectWithValue(err.response?.data?.errors ?? err.message);
            }
            const error = (err as AxiosError);
            const response = error.response;
            if (!response) {
                return rejectWithValue(error.message ?? "Axios error");
            }

            if (response.status >= 400 && response.status < 600) {
                // @ts-ignore
                return rejectWithValue(response.data.error ?? 'Request failed');
            }
            localStorage.removeItem("accessToken");
            return rejectWithValue("Failed to fetch from user profile");
        }
    }
)

export const signUp = createAsyncThunk(
    'auth/signUp',
    async (formData: RegistrationFormData, { fulfillWithValue, rejectWithValue }
) => {
    try {
        const response = await api.post("/auth/register", formData);
        if (response.status !== 201) {
            return rejectWithValue('Unexpected Response from server');
        }

        //TODO don't save to local storage
        localStorage.setItem('accessToken', response.data.token);
        return fulfillWithValue(response.data.user);
    } catch (err: any) {
        if (!(err instanceof AxiosError)) return rejectWithValue(err.response?.data?.errors || err.message);

        const error = (err as AxiosError);
        const response = error.response;
        if (!response) return rejectWithValue(error.message || "Axios error");

        if (response.status >= 400 && response.status < 600) {
            // @ts-ignore
            return rejectWithValue(response.data.error || 'Request failed');
        }

        return rejectWithValue('Unexpected Response from server');
    }
});

export const login = createAsyncThunk(
    'auth/log.in',
    async (formData: LoginFormData, { fulfillWithValue, rejectWithValue }
) => {
    try {
        const response = await api.post("/auth/login", formData);
        console.log(response.data.error);
        if (response.status !== 200) {
            return rejectWithValue('Unexpected Response from server');
        }

        //TODO don't save to local storage
        localStorage.setItem('accessToken', response.data.token);
        return fulfillWithValue(response.data.user);
    } catch (err: any) {
        if (!(err instanceof AxiosError)) return rejectWithValue(err.response?.data?.errors || err.message);

        const error = (err as AxiosError);
        const response = error.response;
        if (!response) return rejectWithValue(error.message || "Axios error");

        if (response.status >= 400 && response.status < 600) { 
            // @ts-ignore
            return rejectWithValue(response.data.error || 'Request failed');
        }

        return rejectWithValue('Unexpected Response from server');
    }
});

const userSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        clearAuthStatus(state) {
            state.authStatus = {
                name: AuthStatus.unauthenticated,
                errorMessage: null
            };
        },
        logOut(state) {
            localStorage.removeItem("accessToken");
            state.user = null;
            state.authStatus = {
                name: AuthStatus.unauthenticated,
                errorMessage: null
            }
        }
    },
    extraReducers: builder => {
        builder.addCase(fetchUserProfile.fulfilled, (state, { payload }: PayloadAction<UserProfile>) => {
            state.user = payload;
            state.authStatus = {
                name: AuthStatus.authenticated,
                errorMessage: null
            };
        })
        .addCase(fetchUserProfile.pending, (state) => {
            state.authStatus = {
                name: AuthStatus.loading,
                errorMessage: null
            };
        })
        .addCase(fetchUserProfile.rejected, (state, { error }) => {
            console.error(error);
            state.user = null;
            state.authStatus = {
                name: AuthStatus.unauthenticated,
                errorMessage: error.message ?? "Failed to fetch user profile due to unknown error."
            };
        });

        builder
            .addCase(signUp.pending, (state) => {
                state.authStatus = {
                    name: AuthStatus.loading,
                    errorMessage: null
                };
            }).addCase(signUp.fulfilled, (state, { payload: user }: PayloadAction<UserProfile>) => {
                state.authStatus = {
                    name: AuthStatus.authenticated,
                    errorMessage: null
                };
            }).addCase(signUp.rejected, (state, { error }) => {
                state.authStatus = {
                    name: AuthStatus.unauthenticated,
                    errorMessage: error.message ?? "Failed to sign up due to unknown error."
                };
            });
            
            builder.addCase(login.pending, (state) => {
                state.authStatus = {
                    name: AuthStatus.loading,
                    errorMessage: null
                };
            }).addCase(login.fulfilled, (state, { payload: user }: PayloadAction<UserProfile>) => {
                state.authStatus = {
                    name: AuthStatus.authenticated,
                    errorMessage: null
                };
            }).addCase(login.rejected, (state, { error }) => {
                state.authStatus = {
                    name: AuthStatus.unauthenticated,
                    errorMessage: error.message ?? "Failed to sign up due to unknown error."
                };
            });
    }
});

export const { clearAuthStatus, logOut } = userSlice.actions;

export default userSlice.reducer;
