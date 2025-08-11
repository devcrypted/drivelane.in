// Seed script for local development
// Run this in the browser console on http://localhost:8788

async function seedDatabase() {
  try {
    console.log('Starting database seeding...');
    
    // Sample cars data
    const cars = [
      {
        name: "Honda City VX 2020",
        price: 900000,
        description: "Well-maintained Honda City with excellent fuel efficiency and modern features. Single owner, all services done at authorized dealer.",
        year: 2020,
        mileage: 35000,
        fuel_type: "Petrol",
        transmission: "Manual",
        engine: "1.5L i-VTEC",
        condition: "Excellent",
        features: ["ABS", "Airbags", "AC", "Power Windows", "Central Locking", "Music System"],
        image_refs: ["honda-city-1.jpg", "honda-city-2.jpg", "honda-city-3.jpg"]
      },
      {
        name: "Maruti Suzuki Swift ZXI 2019",
        price: 650000,
        description: "Sporty Swift with low mileage and great performance. Perfect for city driving with excellent build quality.",
        year: 2019,
        mileage: 28000,
        fuel_type: "Petrol",
        transmission: "Manual",
        engine: "1.2L VVT",
        condition: "Very Good",
        features: ["ABS", "Dual Airbags", "AC", "Power Steering", "Electric Windows"],
        image_refs: ["swift-1.jpg", "swift-2.jpg"]
      },
      {
        name: "Hyundai Creta SX 2021",
        price: 1400000,
        description: "Premium SUV with advanced features and spacious interior. Ideal for family trips and city driving.",
        year: 2021,
        mileage: 22000,
        fuel_type: "Petrol",
        transmission: "Automatic",
        engine: "1.5L Turbo",
        condition: "Excellent",
        features: ["Sunroof", "Touchscreen", "Reverse Camera", "Cruise Control", "Leather Seats", "Climate Control"],
        image_refs: ["creta-1.jpg", "creta-2.jpg", "creta-3.jpg", "creta-4.jpg"]
      },
      {
        name: "Tata Nexon XZ Plus 2022",
        price: 1100000,
        description: "Modern compact SUV with 5-star safety rating and latest technology features. Barely used, like new condition.",
        year: 2022,
        mileage: 8000,
        fuel_type: "Petrol",
        transmission: "Automatic",
        engine: "1.2L Turbo",
        condition: "Like New",
        features: ["Harman Sound System", "Digital Cluster", "Connected Features", "Multiple Drive Modes", "Ambient Lighting"],
        image_refs: ["nexon-1.jpg", "nexon-2.jpg", "nexon-3.jpg"]
      },
      {
        name: "Mahindra Thar LX 2023",
        price: 1600000,
        description: "Adventure-ready SUV with 4WD capability. Perfect for off-road enthusiasts and those who love outdoor adventures.",
        year: 2023,
        mileage: 5000,
        fuel_type: "Diesel",
        transmission: "Manual",
        engine: "2.2L mHawk",
        condition: "Excellent",
        features: ["4WD", "Hard Top", "LED Headlights", "Touchscreen", "Off-road Tyres", "Adventure Ready"],
        image_refs: ["thar-1.jpg", "thar-2.jpg", "thar-3.jpg", "thar-4.jpg", "thar-5.jpg"]
      }
    ];

    // Note: In a real application, you would insert this data through the API
    // For now, this serves as sample data structure
    
    console.log('Sample car data:', cars);
    console.log('To actually seed the database, you would need to use the admin panel or API endpoints.');
    console.log('The database tables are created automatically when the first API call is made.');
    
    return cars;
  } catch (error) {
    console.error('Failed to seed database:', error);
  }
}

// Uncomment the line below to run the seed function
// seedDatabase();
