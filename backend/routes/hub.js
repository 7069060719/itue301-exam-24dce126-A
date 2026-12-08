const express = require("express");
const mongoose = require("mongoose");
const Hub = require("../models/Hub");
const cache = require("../config/cache");
const { auth, authorize } = require("../middleware/auth");

const router = express.Router();

// Get all operational hubs with caching
router.get("/", async (req, res, next) => {
    try {
        const cacheKey = "operationalHubs";

        const cachedHubs = cache.get(cacheKey);

        if (cachedHubs !== undefined) {
            console.log("[CACHE HIT] Operational hubs");

            return res.set("X-Cache","HIT").json(cachedHubs);
        }

        console.log("[CACHE MISS] Fetching hubs from MongoDB");

        const hubs = await Hub.find().sort({ city: 1 }).lean();

        cache.set(cacheKey, hubs, 60); res.set("X-Cache","MISS");

        res.json(hubs);

    } catch (error) {
        next(error);
    }
});

// Admin: Get all hubs
router.get("/all", auth, authorize("admin"), async (req, res, next) => {
    try {
        const hubs = await Hub.find().sort({ city: 1 });

        res.json(hubs);

    } catch (error) {
        next(error);
    }
});

// Admin: Create a hub
router.post("/", auth, authorize("admin"), async (req, res, next) => {
    try {
        const { name, city, pincode } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof city !== "string" ||
            !city.trim() ||
            !/^\d{6}$/.test(String(pincode))
        ) {
            return res.status(400).json({
                message: "Invalid hub details"
            });
        }

        const hub = await Hub.create({
            name,
            city,
            pincode: String(pincode),
            isOperational: true
        });

        // Invalidate cache
        cache.del("operationalHubs");
        console.log("[CACHE INVALIDATED] New hub created");

        res.status(201).json({
            message: "Hub created successfully",
            hub
        });

    } catch (error) {
        next(error);
    }
});

// Admin: Update hub
router.patch("/:id", auth, authorize("agent", "admin"), async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid hub ID"
            });
        }

        const updates = {};

        for (const field of ["name", "city", "pincode", "isOperational"]) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const hub = await Hub.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!hub) {
            return res.status(404).json({
                message: "Hub not found"
            });
        }

        // Invalidate cache
        cache.del("operationalHubs");
        console.log("[CACHE INVALIDATED] Hub updated");

        res.json({
            message: "Hub updated successfully",
            hub
        });

    } catch (error) {
        next(error);
    }
});

// Admin: Deactivate hub
router.delete("/:id", auth, authorize("admin"), async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid hub ID"
            });
        }

        const hub = await Hub.findByIdAndUpdate(
            req.params.id,
            { isOperational: false },
            { new: true }
        );

        if (!hub) {
            return res.status(404).json({
                message: "Hub not found"
            });
        }

        // Invalidate cache
        cache.del("operationalHubs");
        console.log("[CACHE INVALIDATED] Hub deactivated");

        res.json({
            message: "Hub deactivated successfully",
            hub
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
