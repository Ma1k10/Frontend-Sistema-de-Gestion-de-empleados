'use client';

import React from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from '../../src/contexts/AuthContext';
import { EmployeesProvider } from '../../src/contexts/EmployeesContext';
import { SchedulesProvider } from '../../src/contexts/SchedulesContext';
import { ScheduleRequestsProvider } from '../../src/contexts/ScheduleRequestsContext';

export function Providers({ children }) {
  return (
    <AuthProvider>
      <EmployeesProvider>
        <SchedulesProvider>
          <ScheduleRequestsProvider>
            {children}
            <ToastContainer
              position="top-right"
              autoClose={5000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="light"
            />
          </ScheduleRequestsProvider>
        </SchedulesProvider>
      </EmployeesProvider>
    </AuthProvider>
  );
}
