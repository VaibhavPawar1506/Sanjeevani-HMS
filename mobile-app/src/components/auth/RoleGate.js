import React from 'react';
import { useAuth } from '../../context/AuthContext';

/**
 * RoleGate component for conditional UI rendering in React Native.
 * @param {Object} props
 * @param {React.ReactNode} props.children - Components to show if permitted
 * @param {string[]} props.allowedRoles - Roles that can see the content
 */
export const RoleGate = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return null;
  }

  return children;
};

export default RoleGate;
