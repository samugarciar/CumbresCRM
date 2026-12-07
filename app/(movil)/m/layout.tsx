import { redirect } from 'next/navigation';
import { preconnect } from 'react-dom';
import { createClient } from '@/lib/supabase/server';
import { NavMovil } from './NavMovil';

// La vista mínima para el celular de las asesoras: sus visitas, quién fue,
// quién entregó papeles y quién firmó. Vive fuera de (app) a propósito: no
// lleva la barra lateral ni el menú del CRM completo, solo dos pestañas.
//
// Misma verificación que el layout de (app): proxy.ts ya desvía a quien no
// tiene sesión, pero la que cuenta es la que ocurre donde se leen los datos.
export default async function LayoutMovil({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: perfil, error: errorPerfil } = await supabase
    .from('usuarios')
    .select('rol, activo')
    .eq('id', user.id)
    .maybeSingle();

  if (!errorPerfil && (!perfil || perfil.activo === false)) redirect('/login/salir');

  // El contador de la pestaña: a cuántas personas les falta un paso.
  const { data: seguimiento } = await supabase
    .schema('crm')
    .rpc('seguimiento_visitas', { p_todas: false });
  const pendientes = (seguimiento ?? []).filter((s) => s.fase !== 'firmo').length;

  // Registrar un inmueble (ficha y fotos) se hace en la plataforma, en
  // /inmuebles?action=captar: es el trabajo de calle de las asesoras, y ese
  // formulario ya les deja entrar y ya está pensado para el celular. Aquí
  // solo va el enlace. (El 1 dic se enlazó por error a /captaciones, que es
  // otra cosa: contactar a quienes anuncian.)
  const plataforma = process.env.PLATAFORMA_URL?.replace(/\/$/, '');
  const subirInmueble = plataforma ? `${plataforma}/inmuebles?action=captar` : null;
  // Inventarios también vive en la plataforma (/inventarios): el acta, las
  // fotos y la firma biométrica del inquilino. Los asesores ya entran y ven
  // los inventarios de sus inmuebles.
  const inventarios = plataforma ? `${plataforma}/inventarios` : null;

  // La plataforma es otro dominio: abrir la conexión (DNS + TLS) apenas carga
  // /m, para que el toque en «Subir inmueble» o «Inventarios» no la pague.
  if (plataforma) preconnect(plataforma);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background">
      <div className="flex flex-1 flex-col pb-24">{children}</div>
      <NavMovil pendientes={pendientes} subirInmueble={subirInmueble} inventarios={inventarios} />
    </div>
  );
}
