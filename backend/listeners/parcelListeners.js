const parcelEvents = require("../events/parcelEvents");

// Parcel booking event
parcelEvents.on("parcelBooked", (parcel) => {
    console.log(
        `[EVENT] Parcel booked: ${parcel.trackingId}`
    );

    console.log(
        `[NOTIFICATION] Booking confirmed. Charge: Rs.${parcel.charge}`
    );
});

// Status update event
parcelEvents.on("parcelStatusUpdated", (parcel) => {
    console.log(
        `[EVENT] Parcel ${parcel.trackingId} status updated to ${parcel.status}`
    );
});

// Parcel cancellation event
parcelEvents.on("parcelCancelled", (parcel) => {
    console.log(
        `[EVENT] Parcel cancelled: ${parcel.trackingId}`
    );
});

module.exports = parcelEvents;