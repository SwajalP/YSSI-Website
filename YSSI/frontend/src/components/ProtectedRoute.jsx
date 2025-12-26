import React from 'react';
import { isTokenValid } from '../utils/auth';

const ProtectedRoute = ({ children }) => {
  if (!isTokenValid()) {

    window.location.href = '/login';
    return null;
  }

  return children;
};

export default ProtectedRoute;