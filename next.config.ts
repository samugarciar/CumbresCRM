import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Hay un package-lock.json suelto en el directorio del usuario, fuera
  // del repo, y Turbopack lo toma como candidato a raíz del proyecto.
  // Fijarla evita el aviso y hace que el build no dependa de qué haya
  // por encima de esta carpeta.
  turbopack: {
    root: __dirname,
  },

  // No anunciar con qué está hecho: a nadie de fuera le sirve saberlo.
  poweredByHeader: false,

  // Un envío masivo sube las filas del archivo de cartera en una Server
  // Action (hasta 5.000 filas). El tope por defecto es 1 MB; Vercel no deja
  // pasar más de 4,5 MB por petición, así que más no serviría. Ver
  // node_modules/next/dist/docs/01-app/03-api-reference/05-config/
  // 01-next-config-js/serverActions.md
  experimental: {
    serverActions: {
      bodySizeLimit: '4mb',
    },
  },

  // Mi día se quitó el 7 dic: quien la tenga guardada cae en la raíz, y
  // ahí proxy.ts decide entre la Bandeja y la vista del celular.
  // Temporal (307), por si algún día vuelve una página con ese nombre.
  redirects() {
    return [{ source: '/mi-dia', destination: '/', permanent: false }];
  },

  // Un CRM con datos de clientes no se mete en un iframe ajeno ni sale en
  // un buscador. Ver node_modules/next/dist/docs/01-app/03-api-reference/
  // 05-config/01-next-config-js/headers.md
  headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Nadie puede incrustar el CRM en su página para engañar a un
          // asesor y que pulse lo que no ve (clickjacking).
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Al salir hacia otro sitio, no se lleva la ruta: las rutas del
          // CRM llevan ids de contactos.
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
};

export default nextConfig;
