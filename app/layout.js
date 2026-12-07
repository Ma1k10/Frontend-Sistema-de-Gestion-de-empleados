import '../src/index.css';
import { Providers } from './_components/Providers';

export const metadata = {
  title: 'Sistema de Gestión de Horarios',
  description: 'Sistema de gestión de horarios laborales',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
