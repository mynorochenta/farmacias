import { Public_Sans } from 'next/font/google';
import './globals.css';

const fuente = Public_Sans({ subsets: ['latin'], display: 'swap' });

export const metadata = {
  title: 'Facturación | Farmacias Galeno',
  description: 'Sistema interno de facturación de Farmacias Galeno',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={fuente.className}>{children}</body>
    </html>
  );
}
