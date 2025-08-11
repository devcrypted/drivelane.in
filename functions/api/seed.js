export async function onRequestPost({ env }) {
  const { DB } = env;
  
  // Sample cars data
  const sampleCars = [
    {
      name: "Honda City",
      description: "Well-maintained Honda City with low mileage. Perfect for city driving with excellent fuel efficiency.",
      features: ["Power Steering", "Central Locking", "Power Windows", "ABS", "Air Bags", "GPS Navigation"],
      price: 850000,
      seller_name: "Rajesh Kumar",
      seller_contact: "+91 98765 43210",
      image_refs: ["honda-city-1.jpg", "honda-city-2.jpg", "honda-city-3.jpg"]
    },
    {
      name: "Maruti Swift Dzire",
      description: "Spacious and fuel-efficient sedan in excellent condition. Single owner, all papers clear.",
      features: ["Air Conditioning", "Power Steering", "Central Locking", "Alloy Wheels", "Music System"],
      price: 650000,
      seller_name: "Priya Sharma",
      seller_contact: "+91 87654 32109",
      image_refs: ["swift-dzire-1.jpg", "swift-dzire-2.jpg"]
    },
    {
      name: "Hyundai Creta",
      description: "Premium SUV with modern features and great performance. Perfect for both city and highway driving.",
      features: ["Sunroof", "Leather Seats", "Touchscreen Infotainment", "Reverse Camera", "Cruise Control", "6 Airbags"],
      price: 1250000,
      seller_name: "Amit Patel",
      seller_contact: "+91 76543 21098",
      image_refs: ["creta-1.jpg", "creta-2.jpg", "creta-3.jpg", "creta-4.jpg"]
    },
    {
      name: "Tata Nexon",
      description: "Compact SUV with great build quality and safety features. Recently serviced with new tires.",
      features: ["Turbo Engine", "Digital Cluster", "Harman Audio", "ESP", "Hill Hold Control", "5-Star Safety"],
      price: 950000,
      seller_name: "Kavya Reddy",
      seller_contact: "+91 65432 10987",
      image_refs: ["nexon-1.jpg", "nexon-2.jpg"]
    }
  ];

  try {
    // Check if cars already exist
    const existing = await DB.prepare('SELECT COUNT(*) as count FROM cars').first();
    if (existing.count > 0) {
      return json({ success: false, message: 'Database already has cars' });
    }

    // Insert sample cars
    let insertedCount = 0;
    for (const car of sampleCars) {
      try {
        await DB.prepare(`
          INSERT INTO cars (name, description, features, price, seller_name, seller_contact, image_refs)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).bind(
          car.name,
          car.description,
          JSON.stringify(car.features),
          car.price,
          car.seller_name,
          car.seller_contact,
          JSON.stringify(car.image_refs)
        ).run();
        insertedCount++;
      } catch (error) {
        console.error('Error inserting car:', car.name, error);
      }
    }

    return json({ 
      success: true, 
      message: `Successfully seeded ${insertedCount} cars`,
      insertedCount 
    });

  } catch (error) {
    console.error('Seed error:', error);
    return json({ 
      success: false, 
      error: 'Failed to seed database: ' + error.message 
    });
  }
}

function json(data, headers = {}) { 
  return new Response(JSON.stringify(data), { 
    headers: { 'Content-Type': 'application/json', ...headers } 
  }); 
}
