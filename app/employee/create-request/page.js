'use client';

import ProtectedRoute from '../../../src/components/auth/ProtectedRoute';
import AppShell from '../../_components/AppShell';
import View from '../../../src/views/employee/CreateRequest';

export default function Page() {
  return (
    <ProtectedRoute requiredRole="empleado">
      <AppShell>
        <View />
      </AppShell>
    </ProtectedRoute>
  );
}
