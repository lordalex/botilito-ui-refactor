import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const urlSupabase = Deno.env.get('SUPABASE_URL');
const claveSupabaseServicio = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

if (!urlSupabase || !claveSupabaseServicio) {
  console.error("FATAL: Missing Supabase environment variables.");
}

const supabaseAdmin = createClient(urlSupabase!, claveSupabaseServicio!);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
};

function createErrorResponse(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status: status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function verifyToken(token: string | null) {
  if (!token) return { idUsuario: null, rol: 'anon', error: null };
  try {
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !user) return { idUsuario: null, rol: 'anon', error: "Invalid token." };
    
    // Check for admin role first
    const { data: admin, error: adminError } = await supabaseAdmin.from('admins').select('email').eq('email', user.email).maybeSingle();
    if (admin) {
        return { idUsuario: user.id, rol: 'admin', error: null };
    }

    // Fallback to user profile role
    const { data: perfil, error: profileError } = await supabaseAdmin.from('perfiles_usuario').select('rol').eq('id', user.id).maybeSingle();
    if (profileError) {
      console.error('Error fetching user profile role:', profileError);
    }
    return { idUsuario: user.id, rol: perfil?.rol || 'autenticado_sin_perfil', error: null };
  } catch (e) {
    return { idUsuario: null, rol: 'anon', error: "Token verification failed." };
  }
}

const handlers = {
  async manejarBusqueda(documento: any, authUsuario: any) {
    const { nombreTabla, criteriosBusqueda } = documento;
    if (!nombreTabla) return createErrorResponse("'nombreTabla' is required.", 400);

    const { data: permissions, error: permError } = await supabaseAdmin.from('permisos_roles').select('permisos').eq('rol', authUsuario.rol).single();
    if (permError || !permissions) return createErrorResponse("Permission check failed.", 500);
    
    const rule = permissions.permisos[nombreTabla];
    if (!rule || !rule.acciones?.includes('leer')) return createErrorResponse("Access denied.", 403);
    
    let query = supabaseAdmin.from(nombreTabla).select('*');
    let finalCriteria = (typeof criteriosBusqueda === 'object' && !Array.isArray(criteriosBusqueda) && criteriosBusqueda !== null) ? { ...criteriosBusqueda } : {};
    
    if (rule.acceso === 'propio' && authUsuario.idUsuario) {
      if (!rule.columna_propietario) return createErrorResponse("Permission configuration error.", 500);
      finalCriteria[rule.columna_propietario] = authUsuario.idUsuario;
    }

    if (typeof criteriosBusqueda === 'string') {
      query = query.eq('id', criteriosBusqueda);
    } else {
      query = query.match(finalCriteria);
    }
    
    const { data, error } = await query;
    if (error) return createErrorResponse(`Search on table '${nombreTabla}' failed: ${error.message}`, 500);
    
    return new Response(JSON.stringify({ resultados: data || [] }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  },
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const route = url.pathname.replace('/functions/v1/CRUD', '');

    const token = req.headers.get('Authorization')?.replace('Bearer ', '');
    const authUser = await verifyToken(token);
    if (authUser.error && token) {
      return createErrorResponse(authUser.error, 401);
    }

    let document = null;
    if (req.method === 'POST') {
      const body = await req.json();
      document = body.documento || body;
    }
    
    if (route.endsWith('/buscar')) {
      return await handlers.manejarBusqueda(document, authUser);
    }

    return createErrorResponse("Route not found.", 404);
  } catch (err) {
    return createErrorResponse(err.message, 500);
  }
});
