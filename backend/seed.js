require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const Customer = require("./models/Customer");
const Hub = require("./models/Hub");
const connectDB = require("./config/db");

async function seedDatabase() {
    try {
        await connectDB();

        console.log("Starting database seeding...");

        const adminPassword = process.env.SEED_ADMIN_PASSWORD;
        const customerPassword = process.env.SEED_CUSTOMER_PASSWORD;

        if (!adminPassword || !customerPassword) {
            throw new Error("Seed passwords are missing from .env");
        }

        // Create Admin
        const admin = await Customer.findOne({
            email: "admin@swiftparcel.com"
        });

        if (!admin) {
            await Customer.create({
                name: "SwiftParcel Admin",
                email: "admin@swiftparcel.com",
                password: await bcrypt.hash(adminPassword, 10),
                phone: "9000000001",
                role: "admin"
            });

            console.log("Admin created successfully");
        } else {
            console.log("Admin already exists");
        }

        // Create Sample Customer
        const customer = await Customer.findOne({
            email: "customer@swiftparcel.com"
        });

        if (!customer) {
            await Customer.create({
                name: "Test Customer",
                email: "customer@swiftparcel.com",
                password: await bcrypt.hash(customerPassword, 10),
                phone: "9000000002",
                role: "customer"
            });

            console.log("Customer created successfully");
        } else {
            console.log("Customer already exists");
        }

        // Sample Hubs
        const hubs = [
            {
                name: "Ahmedabad Central Hub",
                city: "Ahmedabad",
                pincode: "380001",
                isOperational: true
            },
            {
                name: "Vadodara Central Hub",
                city: "Vadodara",
                pincode: "390001",
                isOperational: true
            },
            {
                name: "Surat Central Hub",
                city: "Surat",
                pincode: "395003",
                isOperational: true
            },
            {
                name: "Rajkot Central Hub",
                city: "Rajkot",
                pincode: "360001",
                isOperational: true
            },
            {
                name: "Mumbai Central Hub",
                city: "Mumbai",
                pincode: "400001",
                isOperational: true
            }
        ];

        for (const hub of hubs) {
            const existing = await Hub.findOne({
                name: hub.name,
                city: hub.city
            });

            if (!existing) {
                await Hub.create(hub);
                console.log(`Hub created: ${hub.name}`);
            } else {
                console.log(`Hub already exists: ${hub.name}`);
            }
        }

        console.log("\nDatabase seeded successfully!");
        console.log("Total Customers:", await Customer.countDocuments());
        console.log("Total Hubs:", await Hub.countDocuments());

    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedDatabase();