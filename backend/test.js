require("dotenv").config();

const dns = require("node:dns");
const mongoose = require("mongoose");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 20000
        });

        console.log("MongoDB Connected Successfully!");
        console.log("Database:", mongoose.connection.name);

        await mongoose.disconnect();

    } catch (error) {
        console.log("Connection Failed:", error.message);

        if (error.reason?.servers) {
            for (const [host, server] of error.reason.servers) {
                console.log("Server:", host);
                console.log("Error:", server.error?.message);
            }
        }

        process.exitCode = 1;
    }
}

connectDB();