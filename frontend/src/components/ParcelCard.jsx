export default function ParcelCard({
    trackingId,destinationCity,weightKg,serviceType,status,charge,onCancel
}) {
    const colors = {
        booked:"#2563eb",
        "in-transit":"#ea580c",
        "out-for-delivery":"#9333ea",
        delivered:"#16a34a",
        cancelled:"#64748b"
    };

    return <article className="card">
        <h3>{trackingId}</h3>
        <span className="badge" style={{background:colors[status]}}>
            {status}
        </span>
        {serviceType==="express" && <strong className="express"> EXPRESS</strong>}
        <p>Destination: {destinationCity}</p>
        <p>Weight: {weightKg} kg</p>
        <p>Service: {serviceType}</p>
        <p>Charge: Rs. {charge}</p>
        {status==="booked" &&
            <button className="danger" onClick={()=>onCancel(trackingId)}>
                Cancel
            </button>}
    </article>;
}
