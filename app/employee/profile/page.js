'use client';

import ProtectedRoute from '../../../src/components/auth/ProtectedRoute';
import AppShell from '../../_components/AppShell';
import View from '../../../src/views/employee/EmployeeProfile';

export default function Page() {
  return (
    <ProtectedRoute requiredRole="empleado">
      <AppShell>
        <View />
      </AppShell>
    </ProtectedRoute>
  );
}
