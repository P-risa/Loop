/* ==========================================
   LOOPLINK - CLOUDFLARE WORKER & D1 API BACKEND
   ========================================== */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // CORS Headers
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
        // 1. GET /api/listings - Fetch all food waste listings
        if (pathname === '/api/listings' && request.method === 'GET') {
          const { results } = await env.DB.prepare('SELECT * FROM listings ORDER BY created_at DESC').all();
          return Response.json(results, { headers: corsHeaders });
        }

        // 2. POST /api/listings - Create new food waste listing
        if (pathname === '/api/listings' && request.method === 'POST') {
          const body = await request.json();
          const { id, title, vendor, category, weight, pricePerKg, pickupDeadlineHours, location, lat, lng, description } = body;

          await env.DB.prepare(`
            INSERT INTO listings (id, title, vendor, category, weight, price_per_kg, pickup_hours, location, lat, lng, description, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available')
          `).bind(id, title, vendor, category, weight, pricePerKg, pickupDeadlineHours, location, lat, lng, description).run();

          return Response.json({ success: true, id }, { headers: corsHeaders });
        }

        // 3. PATCH /api/listings/status - Update listing status (available, reserved, completed)
        if (pathname === '/api/listings/status' && request.method === 'PATCH') {
          const { id, status } = await request.json();
          await env.DB.prepare('UPDATE listings SET status = ? WHERE id = ?').bind(status, id).run();
          return Response.json({ success: true }, { headers: corsHeaders });
        }

        // 4. GET /api/purchases - Fetch farmer purchases
        if (pathname === '/api/purchases' && request.method === 'GET') {
          const { results } = await env.DB.prepare('SELECT * FROM purchases ORDER BY created_at DESC').all();
          return Response.json(results, { headers: corsHeaders });
        }

        // 5. POST /api/purchases - Create farmer purchase
        if (pathname === '/api/purchases' && request.method === 'POST') {
          const body = await request.json();
          const { id, listingId, farmerName, title, vendor, weight, totalPrice, location } = body;

          await env.DB.prepare(`
            INSERT INTO purchases (id, listing_id, farmer_name, title, vendor, weight, total_price, location, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
          `).bind(id, listingId, farmerName, title, vendor, weight, totalPrice, location).run();

          // Mark listing as reserved
          await env.DB.prepare("UPDATE listings SET status = 'reserved' WHERE id = ?").bind(listingId).run();

          return Response.json({ success: true, id }, { headers: corsHeaders });
        }

        // 6. PATCH /api/purchases/status - Update purchase status
        if (pathname === '/api/purchases/status' && request.method === 'PATCH') {
          const { id, listingId, status } = await request.json();
          await env.DB.prepare('UPDATE purchases SET status = ? WHERE id = ?').bind(status, id).run();
          if (listingId) {
            await env.DB.prepare('UPDATE listings SET status = ? WHERE id = ?').bind(status === 'completed' ? 'completed' : 'reserved', listingId).run();
          }
          return Response.json({ success: true }, { headers: corsHeaders });
        }

        // 7. POST /api/profile - Save User Profile
        if (pathname === '/api/profile' && request.method === 'POST') {
          const body = await request.json();
          const { id, name, phone, role, bankName, bankNumber, accountName } = body;

          await env.DB.prepare(`
            INSERT INTO users (id, name, phone, role, bank_name, bank_number, account_name)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
            name=excluded.name, phone=excluded.phone, role=excluded.role,
            bank_name=excluded.bank_name, bank_number=excluded.bank_number, account_name=excluded.account_name
          `).bind(id || 'user-default', name, phone, role, bankName, bankNumber, accountName).run();

          return Response.json({ success: true }, { headers: corsHeaders });
        }

        return Response.json({ error: 'API route not found' }, { status: 404, headers: corsHeaders });
      } catch (err) {
        return Response.json({ error: err.message }, { status: 500, headers: corsHeaders });
      }
    }

    // Serve Static Assets via Cloudflare Pages Asset Fetcher
    return env.ASSETS.fetch(request);
  }
};
