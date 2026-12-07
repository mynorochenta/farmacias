import { redirect } from 'next/navigation';

// La página de inicio lleva directo al listado de facturas.
export default function Inicio() {
  redirect('/facturas');
}
