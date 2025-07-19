import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import {selectAuthStatus, selectUserProfile} from "~/store/selectors/userSelector";
import {useSelector} from "react-redux";
import {AuthStatus} from "~/types/userTypes";


export default function RedirectPage() {
    const navigate = useNavigate();
    const authStatus = useSelector(selectAuthStatus);
    const userProfile = useSelector(selectUserProfile);

    useEffect(() => {
        if (authStatus.name === AuthStatus.authenticated) {
            navigate('/trips', { replace: true });
        } else if (authStatus.name === AuthStatus.unauthenticated) {
            navigate("/login", { replace: true });
        }
    }, [navigate, authStatus, userProfile]);

    return null;
}

