import { useEffect } from 'react';
import { useNavigate } from 'react-router';

export default function RedirectPage() {
    const navigate = useNavigate();
    useEffect(() => {
        if (localStorage.getItem("accessToken")) {
            navigate('/trips', { replace: true });
		} else {
            navigate("/login", { replace: true });
        }
    }, [navigate]);
    return null;
}