'use client';

import ProtectedRoute from '../../../../src/components/auth/ProtectedRoute';
import AppShell from '../../../_components/AppShell';
import View from '../../../../src/views/admin/EmployeeRequestDetail';

export default function Page() {
  return (
    <ProtectedRoute requiredRole="admin">
      <AppShell>
        <View />
      </AppShell>
    </ProtectedRoute>
  );
}
