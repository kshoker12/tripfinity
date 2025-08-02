import {createAsyncThunk, createSlice, type PayloadAction} from "@reduxjs/toolkit";
import { AxiosError } from "axios";
import api, {refreshApi} from "~/api/axios";
import { AuthStatus, type LoginFormData, type RegistrationFormData, type UserProfile, type UserState } from "~/types/userTypes";

const initialState: UserState = {
    user: null,
    authStatus: {
        name: AuthStatus.loading,
        errorMessage: null
    },
    accessToken: null,
    isLoadingProfile: true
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

        return fulfillWithValue(response.data.token);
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
    'auth/login',
    async (formData: LoginFormData, { fulfillWithValue, rejectWithValue }
) => {
    try {
        const response = await api.post("/auth/login", formData);

        if (response.status !== 200) {
            return rejectWithValue('Unexpected Response from server');
        }

        return fulfillWithValue(response.data.token);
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

export const logout = createAsyncThunk<void>(
    "auth/logout",
    async (_, { dispatch, rejectWithValue }
    ) => {
        dispatch(logOut());
        try {
            await api.get("/auth/logout"); // Clear the refresh cookie
        } catch (error) {
           return rejectWithValue((error as Error).message || "Failed to logout");
        }
    }
);

/**
 * Pings refresh endpoint to get access token if refresh token is still valid
 */
export const getAccessToken = createAsyncThunk(
    "auth/getAccessToken",
    async (_, { fulfillWithValue, rejectWithValue }) => {
        try {
            const response = await refreshApi.get("/auth/refresh");

            if (response.status !== 200) {
                return rejectWithValue('Unexpected Response from server');
            }

            return fulfillWithValue(response.data.token);
        }
        catch (error) {
            return rejectWithValue((error as Error).message || "Failed to get access token");
        }
    }
);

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
            state.accessToken = null;
            state.user = null;
            state.authStatus = {
                name: AuthStatus.unauthenticated,
                errorMessage: null
            };
        },
        setAccessToken(state, action: PayloadAction<string>) {
            state.accessToken = action.payload;
        },
        clearAccessToken(state) {
            state.accessToken = null;
        },
    },
    extraReducers: builder => {
        builder.addCase(fetchUserProfile.fulfilled, (state, { payload }: PayloadAction<UserProfile>) => {
            state.user = payload;
            state.isLoadingProfile = false;
        })
        .addCase(fetchUserProfile.pending, (state) => {
            state.isLoadingProfile = true;
        })
        .addCase(fetchUserProfile.rejected, (state, { payload: errorMessage }) => {
            state.user = null;
            state.isLoadingProfile = false;
        });

        builder
            .addCase(signUp.pending, (state) => {
                state.authStatus = {
                    name: AuthStatus.loading,
                    errorMessage: null
                };
            }).addCase(signUp.fulfilled, (state, { payload: accessToken }: PayloadAction<string>) => {
                state.authStatus = {
                    name: AuthStatus.authenticated,
                    errorMessage: null
                };
                state.accessToken = accessToken;
            }).addCase(signUp.rejected, (state, { payload: errorMessage }) => {
                state.authStatus = {
                    name: AuthStatus.unauthenticated,
                    errorMessage: errorMessage as string
                };
            });
            
            builder.addCase(login.pending, (state) => {
                state.authStatus = {
                    name: AuthStatus.loading,
                    errorMessage: null
                };
            }).addCase(login.fulfilled, (state, { payload: accessToken }: PayloadAction<string>) => {
                state.authStatus = {
                    name: AuthStatus.authenticated,
                    errorMessage: null
                };
                state.accessToken = accessToken;
            }).addCase(login.rejected, (state, action) => {
                state.authStatus = {
                    name: AuthStatus.unauthenticated,
                    errorMessage: action.payload as string
                };
            });

            builder.addCase(getAccessToken.pending, (state) => {
                state.authStatus = {
                    name: AuthStatus.loading,
                    errorMessage: null
                };
            }).addCase(getAccessToken.fulfilled, (state, {payload: accessToken}) => {
                state.authStatus = {
                    name: AuthStatus.authenticated,
                    errorMessage: null
                };
                state.accessToken = accessToken;
            }).addCase(getAccessToken.rejected, (state, action) => {
                state.authStatus = {
                    name: AuthStatus.unauthenticated,
                    errorMessage: action.payload as string
                };
                state.accessToken = null;
            })
    }
});

export const { clearAuthStatus, setAccessToken, logOut, clearAccessToken } = userSlice.actions;

export default userSlice.reducer;
