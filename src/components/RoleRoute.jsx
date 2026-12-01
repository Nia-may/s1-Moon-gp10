import {Navigate, Outlet} from 'react-router'
import {useAuth} from '../hooks/useAuth'
import {Loading} from './Status'

//This is UI only as the real protection is at firestore.rules
function RoleRoute({roles}){
    const { user, role, loading} = useAuth()
    if (loading) return <Loading />
    if (!user) return <Navigate to="/login" replace />

    //check whether the user's role is allowed, TODO 1
    if (!roles.includes(role)){
        return <p>This page is for {roles.join('or')} accounts.</p>
    }
    
    return <Outlet />
}

export default RoleRoute