/* ==========================================
   LOOPLINK - CLOUDFLARE WORKER & D1 API BACKEND
   ========================================== */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // API Routes Handler
    if (pathname.startsWith('/api/')) {
      try {
        if (pathname === '/api/listings' && request.method === 'GET') {
          if (!env.DB) return Response.json([], { headers: corsHeaders });
          const { results } = await env.DB.prepare('SELECT * FROM listings ORDER BY created_at DESC').all();
          return Response.json(results || [], { headers: corsHeaders });
        }

        if (pathname === '/api/listings' && request.method === 'POST') {
          const body = await request.json();
          const { id, title, vendor, category, weight, pricePerKg, pickupDeadlineHours, location, lat, lng, description } = body;

          if (env.DB) {
            await env.DB.prepare(`
              INSERT INTO listings (id, title, vendor, category, weight, price_per_kg, pickup_hours, location, lat, lng, description, status)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available')
            `).bind(id, title, vendor, category, weight, pricePerKg, pickupDeadlineHours, location, lat, lng, description).run();
          }

          return Response.json({ success: true, id }, { headers: corsHeaders });
        }

        if (pathname === '/api/listings/status' && request.method === 'PATCH') {
          const { id, status } = await request.json();
          if (env.DB) {
            await env.DB.prepare('UPDATE listings SET status = ? WHERE id = ?').bind(status, id).run();
          }
          return Response.json({ success: true }, { headers: corsHeaders });
        }

        if (pathname === '/api/purchases' && request.method === 'GET') {
          if (!env.DB) return Response.json([], { headers: corsHeaders });
          const { results } = await env.DB.prepare('SELECT * FROM purchases ORDER BY created_at DESC').all();
          return Response.json(results || [], { headers: corsHeaders });
        }

        if (pathname === '/api/purchases' && request.method === 'POST') {
          const body = await request.json();
          const { id, listingId, farmerName, title, vendor, weight, totalPrice, location } = body;

          if (env.DB) {
            await env.DB.prepare(`
              INSERT INTO purchases (id, listing_id, farmer_name, title, vendor, weight, total_price, location, status)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
            `).bind(id, listingId, farmerName, title, vendor, weight, totalPrice, location).run();
            await env.DB.prepare("UPDATE listings SET status = 'reserved' WHERE id = ?").bind(listingId).run();
          }

          return Response.json({ success: true, id }, { headers: corsHeaders });
        }

        if (pathname === '/api/profile' && request.method === 'POST') {
          const body = await request.json();
          const { id, name, phone, role, bankName, bankNumber, accountName } = body;

          if (env.DB) {
            await env.DB.prepare(`
              INSERT INTO users (id, name, phone, role, bank_name, bank_number, account_name)
              VALUES (?, ?, ?, ?, ?, ?, ?)
              ON CONFLICT(id) DO UPDATE SET
              name=excluded.name, phone=excluded.phone, role=excluded.role,
              bank_name=excluded.bank_name, bank_number=excluded.bank_number, account_name=excluded.account_name
            `).bind(id || 'user-default', name, phone, role, bankName, bankNumber, accountName).run();
          }

          return Response.json({ success: true }, { headers: corsHeaders });
        }

        return Response.json({ error: 'API route not found' }, { status: 404, headers: corsHeaders });
      } catch (err) {
        return Response.json({ error: err.message }, { status: 500, headers: corsHeaders });
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response('LoopLink Worker Active', { headers: corsHeaders });
  }
};
