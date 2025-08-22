import { useNavigate } from 'react-router';
import { logout } from '../services/auth';

const UserCabinet = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        logout(); // Clear auth tokens and user data
        navigate('/login', { replace: true }); // Redirect to login page
    };
    return (
        <div>
            <h1>User Cabinet</h1>
            <button className="btn btn-error" onClick={handleLogout}>
                LogOut
            </button>
        </div>
    );
};

export default UserCabinet;
