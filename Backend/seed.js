require("dotenv").config();
const mongoose = require("mongoose");
const Plan = require("./src/Model/Plan");
const Trainer = require("./src/Model/Trainer");
const User = require("./src/Model/User");
const Booking = require("./src/Model/Booking");
const TrainerPlan = require("./src/Model/TrainerPlan");
const Subscription = require("./src/Model/Subscription");

mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/gymDB")
    .then(() => console.log("Connected to MongoDB for seeding..."))
    .catch(err => console.error("Could not connect to MongoDB", err));

const seedPlans = [
    {
        name: "Basic Gym Fee",
        duration: "1 Month",
        durationDays: 30,
        price: 1500,
        features: ["Standard Equipment", "Locker Room", "1 Hour Session"],
    },
    {
        name: "Pro Gym Fee",
        duration: "3 Months",
        durationDays: 90,
        price: 4000,
        features: ["All Equipment", "Shower", "Personal Locker"],
    },
    {
        name: "Elite Gym Fee",
        duration: "1 Year",
        durationDays: 365,
        price: 12000,
        features: ["24/7 Access", "Sauna & Steam", "VIP Lounge", "Guest Passes"],
    }
];

const seedTrainers = [
    {
        name: "John Muscle",
        specialization: "Bodybuilding",
        experience: 8,
        phone: "1234567890",
        email: "john@gym.com",
        password: "Train@2024"
    },
    {
        name: "Jane Yoga",
        specialization: "Flexibility",
        experience: 5,
        phone: "9876543210",
        email: "jane@gym.com",
        password: "Train@2024"
    }
];

const seedMembers = [
    {
        name: "Alice Active",
        email: "alice@example.com",
        password: "Member@2024",
        phone: "1112223333",
        role: "member"
    },
    {
        name: "Bob Beginner",
        email: "bob@example.com",
        password: "Member@2024",
        phone: "4445556666",
        role: "member"
    },
    {
        name: "Charlie Cross",
        email: "charlie@example.com",
        password: "Member@2024",
        phone: "7778889999",
        role: "member"
    }
];

const seedDB = async () => {
    try {
        console.log("Cleaning Database...");
        await Plan.deleteMany({});
        await Trainer.deleteMany({});
        await User.deleteMany({});
        await Booking.deleteMany({});
        await TrainerPlan.deleteMany({});
        await Subscription.deleteMany({});

        console.log("Seeding Gym Fee Plans (Base)...");
        const createdPlans = await Plan.insertMany(seedPlans);

        // ⚠️ DEV ONLY — These are seeded test accounts. Never use these credentials in production.
        console.log("Seeding Owners & Admins...");
        await User.create({ name: "Gym Owner", email: "owner@gym.com", password: "Owner@2024", phone: "9999999999", role: "owner" });
        await User.create({ name: "System Admin", email: "admin@gym.com", password: "Admin@2024", phone: "0000000000", role: "admin" });

        console.log("Seeding Trainers with Mandatory Gym Fees...");
        const createdTrainers = [];
        const createdTrainerPlans = [];
        for (const t of seedTrainers) {
            const trainerUser = await User.create({
                name: t.name, email: t.email, password: t.password, phone: t.phone, role: "trainer"
            });
            const trainer = await Trainer.create({
                user: trainerUser._id, name: t.name, specialization: t.specialization, 
                experience: t.experience, phone: t.phone, email: t.email
            });
            createdTrainers.push(trainer);

            // Mandatory Gym Fee for Trainer
            await Subscription.create({
                user: trainerUser._id,
                plan: createdPlans[0]._id, // Basic Plan
                startDate: new Date(),
                endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                status: "active",
                paymentId: "GYM-FEE-TRN-" + Math.random().toString(36).substr(2, 4).toUpperCase()
            });

            const tp = await TrainerPlan.create({
                trainer: trainer._id,
                name: `${t.name}'s Specialization`,
                durationDays: 30,
                price: 3000,
                description: "Focused training sessions with custom diet.",
                features: ["1-on-1 Guidance", "Diet Chart", "Weekly Analysis"]
            });
            createdTrainerPlans.push(tp);
        }

        console.log("Seeding Members with Mandatory Gym Fees & Pending Trainer Plans...");
        for (let i = 0; i < seedMembers.length; i++) {
            const m = seedMembers[i];
            const memberUser = await User.create(m);
            
            // 1. Mandatory Gym Fee Subscription
            const gymPlan = createdPlans[i % createdPlans.length];
            await Subscription.create({
                user: memberUser._id,
                plan: gymPlan._id,
                startDate: new Date(),
                endDate: new Date(Date.now() + gymPlan.durationDays * 24 * 60 * 60 * 1000),
                status: "active",
                paymentId: "GYM-FEE-MBR-" + Math.random().toString(36).substr(2, 4).toUpperCase()
            });

            // 2. Pending Trainer Plan for test
            if (i < 2) { 
                const trainer = createdTrainers[i];
                const trainerPlan = createdTrainerPlans[i];
                await Subscription.create({
                    user: memberUser._id,
                    trainer: trainer._id,
                    trainerPlan: trainerPlan._id,
                    startDate: new Date(),
                    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                    status: "pending", // Starts as pending
                    paymentId: "TRN-REQ-" + Math.random().toString(36).substr(2, 4).toUpperCase()
                });
            }
        }

        console.log("✅ Database Seeded with Member/Trainer Gym Fees and Pending requests!");
    } catch (error) {
        console.error("❌ Seeding Error:", error);
    } finally {
        mongoose.connection.close();
    }
};

seedDB();
