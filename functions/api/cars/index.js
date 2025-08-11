async function ensureTables(DB) {
  try {
    // Create tables if they don't exist using individual statements
    const createStatements = [
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        name TEXT,
        profile_pic TEXT,
        is_admin INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS cars (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        features TEXT,
        price INTEGER NOT NULL,
        seller_name TEXT,
        seller_contact TEXT,
        image_refs TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS favorites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        car_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, car_id),
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(car_id) REFERENCES cars(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        expires_at INTEGER NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      )`
    ];

    for (const statement of createStatements) {
      await DB.prepare(statement).run();
    }
    
    return true;
  } catch (error) {
    console.log('Table creation error:', error.message);
    return false;
  }
}

export async function onRequestGet({ env, request }) {
  const { DB } = env;
  const url = new URL(request.url);
  const carId = url.searchParams.get('id');
  
  // Ensure tables exist
  await ensureTables(DB);
  
  try {
    if (carId) {
      // Return specific car
      const rs = await DB.prepare(`SELECT id, name, description, price, features, seller_name, seller_contact, image_refs FROM cars WHERE id = ?`).bind(carId).first();
      if (!rs) {
        return json({ error: 'Car not found' }, {}, 404);
      }
      const car = {
        ...rs,
        image_refs: rs.image_refs ? JSON.parse(rs.image_refs) : [],
        features: rs.features ? JSON.parse(rs.features) : []
      };
      return json({ car }, { 'Cache-Control': 'public, s-maxage=120' });
    } else {
      // Return all cars
      const rs = await DB.prepare(`SELECT id, name, description, price, features, image_refs FROM cars ORDER BY created_at DESC LIMIT 50`).all();
      const cars = rs.results.map(row => ({
        ...row,
        image_refs: row.image_refs ? JSON.parse(row.image_refs) : [],
        features: row.features ? JSON.parse(row.features) : []
      }));
      return json({ cars }, { 'Cache-Control': 'public, s-maxage=120' });
    }
  } catch (error) {
    console.error('Database error:', error);
    return json({ cars: [], error: 'Database error: ' + error.message });
  }
}

function json(data, headers = {}, status = 200) { return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...headers } }); }
