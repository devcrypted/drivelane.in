// Sample data for seeding the Drivelane database
export const sampleCars = [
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
    },
    {
        name: "Mahindra XUV300",
        description: "Feature-packed sub-compact SUV with premium interiors and excellent driving dynamics.",
        features: ["7 Airbags", "Dual Zone AC", "Electric Sunroof", "Front Parking Sensors", "Cruise Control"],
        price: 1100000,
        seller_name: "Vikram Singh",
        seller_contact: "+91 54321 09876",
        image_refs: ["xuv300-1.jpg", "xuv300-2.jpg", "xuv300-3.jpg"]
    },
    {
        name: "Toyota Innova Crysta",
        description: "Reliable MPV perfect for family trips. Well-maintained with complete service history.",
        features: ["8-Seater", "Diesel Engine", "Touchscreen", "Rear AC", "Captain Seats", "ABS with EBD"],
        price: 1850000,
        seller_name: "Suresh Gupta",
        seller_contact: "+91 43210 98765",
        image_refs: ["innova-1.jpg", "innova-2.jpg", "innova-3.jpg"]
    }
];

export const sampleUsers = [
    {
        email: "admin@drivelane.in",
        name: "Admin User",
        is_admin: 1
    },
    {
        email: "john.doe@gmail.com",
        name: "John Doe",
        is_admin: 0
    },
    {
        email: "jane.smith@gmail.com",
        name: "Jane Smith",
        is_admin: 0
    }
];

// Function to seed data via API calls
export async function seedDatabase(baseUrl = 'http://localhost:8788') {
    console.log('Starting database seeding...');
    
    try {
        // First, let's try to create some cars via the admin API
        for (const car of sampleCars) {
            const formData = new FormData();
            formData.append('name', car.name);
            formData.append('description', car.description);
            formData.append('features', JSON.stringify(car.features));
            formData.append('price', car.price.toString());
            formData.append('seller_name', car.seller_name);
            formData.append('seller_contact', car.seller_contact);
            formData.append('image_refs', JSON.stringify(car.image_refs));
            
            const response = await fetch(`${baseUrl}/api/admin/cars`, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            if (result.error) {
                console.error(`Failed to create car ${car.name}:`, result.error);
            } else {
                console.log(`✓ Created car: ${car.name}`);
            }
        }
        
        console.log('Database seeding completed!');
    } catch (error) {
        console.error('Error during seeding:', error);
    }
}

// If running in browser, expose globally
if (typeof window !== 'undefined') {
    window.seedDatabase = seedDatabase;
    window.sampleCars = sampleCars;
    window.sampleUsers = sampleUsers;
}
