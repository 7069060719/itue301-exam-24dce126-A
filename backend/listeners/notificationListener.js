const events = require("../events/parcelEvents");

events.on("parcel-booked", async (data) => {
    try {
        console.log("[NOTIFY] start", new Date().toISOString(), data);
        await new Promise(resolve => setTimeout(resolve, 2000));
        console.log("[NOTIFY] done", new Date().toISOString(), data.trackingId);
    } catch (error) {
        console.error("[NOTIFY] error", error.message);
    }
});
