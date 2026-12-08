const parcelEvents = require("../events/parcelEvents");
const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");

const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");

const { auth, authorize } = require("../middleware/auth");

const router = express.Router();

// Create a parcel
router.post("/", auth, authorize("customer"), async (req, res, next) => {
    try {
        const {
            originHubId,
            destinationCity,
            weightKg,
            serviceType = "standard"
        } = req.body;

        const weight = weightKg;

        if (
            !mongoose.isValidObjectId(originHubId) ||
            typeof destinationCity !== "string" ||
            !destinationCity.trim() ||
            !Number.isFinite(weight) ||
            weight < 0.1 ||
            weight > 30 ||
            !["standard", "express"].includes(serviceType)
        ) {
            return res.status(400).json({
                message: "Invalid parcel details"
            });
        }

        const hub = await Hub.findOne({
            _id: originHubId,
            isOperational: true
        });

        if (!hub) {
            return res.status(400).json({
                message: "Operational hub not found"
            });
        }

        const rate = serviceType === "express" ? 1.5 : 1;
        const charge = Math.round((50 + 20 * weight) * rate);

        const trackingId =
            "SP" + crypto.randomBytes(8).toString("hex").toUpperCase();

        const parcel = await Parcel.create({
            trackingId,
            customerId: req.user.id,
            originHubId,
            destinationCity,
            weightKg: weight,
            serviceType,
            charge,
            status: "booked"
        });

       const customer = await require("../models/Customer").findById(req.user.id);
        parcelEvents.emit("parcel-booked", {
            trackingId: parcel.trackingId,
            destinationCity: parcel.destinationCity,
            email: customer?.email
        });

res.status(201).json({
    message: "Parcel booked successfully",
    parcel
});

    } catch (error) {
        next(error);
    }
});

// Get customer's own parcels
router.get("/my", auth, authorize("customer"), async (req, res, next) => {
    try {
        const parcels = await Parcel.find({
            customerId: req.user.id
        })
            .populate("originHubId", "name city pincode")
            .sort({ createdAt: -1 });

        res.json(parcels);

    } catch (error) {
        next(error);
    }
});

// Track parcel using tracking ID
router.get("/track/:trackingId", async (req, res, next) => {
    try {
        const parcel = await Parcel.findOne({
            trackingId: req.params.trackingId
        })
            .select("trackingId status destinationCity serviceType updatedAt");

        if (!parcel) {
            return res.status(404).json({
                message: "Parcel not found"
            });
        }

        res.json(parcel);

    } catch (error) {
        next(error);
    }
});

// Admin: Get all parcels
router.get("/", auth, authorize("agent", "admin"), async (req, res, next) => {
    try {
        const parcels = await Parcel.find()
            .populate("customerId", "name email phone")
            .populate("originHubId", "name city pincode")
            .sort({ createdAt: -1 });

        res.json(parcels);

    } catch (error) {
        next(error);
    }
});

// Admin: Update parcel status
router.patch(
    "/:id/status",
    auth,
    authorize("agent", "admin"),
    async (req, res, next) => {
        try {
            const { status } = req.body;

            const validStatuses = [
                "booked",
                "in-transit",
                "out-for-delivery",
                "delivered",
                "cancelled"
            ];

            if (
                !mongoose.isValidObjectId(req.params.id) ||
                !validStatuses.includes(status)
            ) {
                return res.status(400).json({
                    message: "Invalid parcel ID or status"
                });
            }

            const FLOW = ["booked","in-transit","out-for-delivery","delivered"];
            const previous = FLOW[FLOW.indexOf(status)-1];
            if (!previous) return res.status(400).json({message:"Invalid transition"});
            const parcel = await Parcel.findOneAndUpdate(
                {_id:req.params.id,status:previous},
                { status },
                { new: true, runValidators: true }
            );

            if (!parcel) {
                return res.status(400).json({
                    message: "Parcel not found"
                });
            }

         parcelEvents.emit("parcelStatusUpdated", parcel);

res.json({
    message: "Parcel status updated successfully",
    parcel
});

        } catch (error) {
            next(error);
        }
    }
);

// Customer: Cancel own booked parcel
router.patch(
    "/:id/cancel",
    auth,
    authorize("customer"),
    async (req, res, next) => {
        try {
            if (!mongoose.isValidObjectId(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid parcel ID"
                });
            }

            const existing = await Parcel.findById(req.params.id);
            if (!existing) return res.status(404).json({message:"Parcel not found"});
            if (String(existing.customerId) !== req.user.id) return res.status(403).json({message:"Not owner"});
            if (existing.status !== "booked") return res.status(400).json({message:"Cannot cancel"});
            const parcel = await Parcel.findOneAndUpdate(
                {
                    _id: req.params.id,
                    customerId: req.user.id,
                    status: "booked"
                },
                { status: "cancelled" },
                { new: true, runValidators: true }
            );

            if (!parcel) {
                return res.status(404).json({
                    message: "Parcel not found or cannot be cancelled"
                });
            }

         parcelEvents.emit("parcelCancelled", parcel);

res.json({
    message: "Parcel cancelled successfully",
    parcel
});

        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;
