import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

// A dónde cae quien entra desde un celular (proxy.ts manda aquí la raíz).
// La vista mínima es para las asesoras; la administradora sigue en Mi día,
// que en el celular también funciona, y puede entrar a /m/visitas a mano.
export default async function EntradaMovil() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('rol')
    .eq('id', user.id)
    .maybeSingle();

  redirect(perfil?.rol === 'asesor' ? '/m/visitas' : '/mi-dia');
}
