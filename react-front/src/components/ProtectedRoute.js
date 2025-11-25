import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requiredRole, redirectTo }) => {
  // Check if user is authenticated
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  
  // If no user is logged in, redirect to appropriate login
  if (!user) {
    return <Navigate to={redirectTo} replace />;
  }
  
  // If specific role is required
  if (requiredRole) {
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    // User must have one of the required roles
    if (!roles.includes(user.role)) {
      // Redirect based on user's actual role
      if (user.role === 'superuser') {
        return <Navigate to="/su-homepage" replace />;
      } else if (user.role === 'admin') {
        return <Navigate to="/sa-homepage" replace />;
      } else if (user.role === 'jail_officer') {
        return <Navigate to="/jo-homepage" replace />;
      } else {
        return <Navigate to={redirectTo} replace />;
      }
    }
  } else {
    // No specific role required, but check if user has privileged role
    // Superusers should only access their homepage
    if (user.role === 'superuser') {
      return <Navigate to="/su-homepage" replace />;
    }
    // Admins should only access their homepage  
    if (user.role === 'admin') {
      return <Navigate to="/sa-homepage" replace />;
    }
    // Jail officers should only access their homepage
    if (user.role === 'jail_officer') {
      return <Navigate to="/jo-homepage" replace />;
    }
  }
  
  return children;
};

export default ProtectedRoute;