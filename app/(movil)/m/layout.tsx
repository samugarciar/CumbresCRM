import { redirect } from 'next/navigation';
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

  // Captaciones vive en la plataforma. Desde el 1 dic 2026 deja entrar a
  // administradores y asesores (su migración
  // 2026-12-01_captaciones_para_asesores.sql y el cambio en sus acciones):
  // tiene que estar publicado allá antes que esto, o a una asesora el
  // enlace la devuelve al inicio.
  const plataforma = process.env.PLATAFORMA_URL?.replace(/\/$/, '');
  const captaciones =
    plataforma && (perfil?.rol === 'admin' || perfil?.rol === 'asesor')
      ? `${plataforma}/captaciones`
      : null;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background">
      <div className="flex flex-1 flex-col pb-24">{children}</div>
      <NavMovil pendientes={pendientes} captaciones={captaciones} />
    </div>
  );
}
