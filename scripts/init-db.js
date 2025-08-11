#!/usr/bin/env node

// Database initialization script for local development
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const BASE_URL = 'http://localhost:8788';

// Function to check if API is available
async function checkAPI() {
    try {
        const response = await fetch(`${BASE_URL}/api/health`);
        return response.ok;
    } catch (error) {
        return false;
    }
}

// Function to initialize database tables by making API calls
async function initializeDatabase() {
    console.log('🚀 Initializing Drivelane database...');
    
    // Check if the API is running
    const apiAvailable = await checkAPI();
    if (!apiAvailable) {
        console.log('❌ API not available. Make sure the server is running on http://localhost:8788');
        return;
    }
    
    console.log('✅ API is available');
    
    // Try to get existing cars to see if database is working
    try {
        const response = await fetch(`${BASE_URL}/api/cars`);
        const data = await response.json();
        console.log('✅ Database connection working');
        
        if (data.cars && data.cars.length > 0) {
            console.log(`📊 Found ${data.cars.length} existing cars`);
            return;
        }
        
        console.log('📝 No cars found, seeding with sample data...');
        await seedSampleData();
        
    } catch (error) {
        console.log('⚠️  Database may not be initialized. Trying to seed data anyway...');
        await seedSampleData();
    }
}

async function seedSampleData() {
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
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const car of sampleCars) {
        try {
            const formData = new FormData();
            formData.append('name', car.name);
            formData.append('description', car.description);
            formData.append('features', JSON.stringify(car.features));
            formData.append('price', car.price.toString());
            formData.append('seller_name', car.seller_name);
            formData.append('seller_contact', car.seller_contact);
            formData.append('image_refs', JSON.stringify(car.image_refs));
            
            const response = await fetch(`${BASE_URL}/api/admin/cars`, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            if (result.error) {
                console.log(`❌ Failed to create ${car.name}: ${result.error}`);
                errorCount++;
            } else {
                console.log(`✅ Created: ${car.name}`);
                successCount++;
            }
        } catch (error) {
            console.log(`❌ Error creating ${car.name}: ${error.message}`);
            errorCount++;
        }
    }
    
    console.log(`\n📊 Seeding complete: ${successCount} success, ${errorCount} errors`);
}

// Run the initialization
initializeDatabase().catch(console.error);
