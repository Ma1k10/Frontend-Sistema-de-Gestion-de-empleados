'use client';

import ProtectedRoute from '../../../src/components/auth/ProtectedRoute';
import AppShell from '../../_components/AppShell';
import View from '../../../src/views/user/RequestStatus';

export default function Page() {
  return (
    <ProtectedRoute>
      <AppShell>
        <View />
      </AppShell>
    </ProtectedRoute>
  );
}
