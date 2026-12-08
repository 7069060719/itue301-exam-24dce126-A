import {useEffect,useState} from "react";
import api from "../api/axios";

export default function BookParcelPage() {
    const [hubs,setHubs] = useState([]);
    const [originHubId,setOrigin] = useState("");
    const [destinationCity,setDestination] = useState("");
    const [weightKg,setWeight] = useState(1);
    const [serviceType,setService] = useState("standard");
    const [message,setMessage] = useState("");
    const [loading,setLoading] = useState(true);

    const estimate = Math.round(
        (50+20*Number(weightKg))*(serviceType==="express"?1.5:1)
    );

    useEffect(()=>{
        api.get("/hubs")
        .then(r=>setHubs(r.data))
        .catch(()=>setMessage("Unable to load hubs"))
        .finally(()=>setLoading(false));
    },[]);

    async function submit(e) {
        e.preventDefault();
        setLoading(true);
        try {
            const {data} = await api.post("/parcels",{
                originHubId,destinationCity,
                weightKg:Number(weightKg),serviceType
            });
            setMessage("Booked successfully! Tracking ID: "+data.parcel.trackingId);
        } catch(e) {
            setMessage(e.response?.data?.message || "Booking failed");
        } finally {
            setLoading(false);
        }
    }

    return <form className="card form" onSubmit={submit}>
        <h1>Book Parcel</h1>
        <label>Origin Hub</label>
        <select required value={originHubId} onChange={e=>setOrigin(e.target.value)}>
            <option value="">Select hub</option>
            {hubs.filter(h=>h.isOperational).map(h=>
                <option key={h._id} value={h._id}>{h.name} - {h.city}</option>
            )}
        </select>
        <label>Destination City</label>
        <input required value={destinationCity} onChange={e=>setDestination(e.target.value)}/>
        <label>Weight (kg)</label>
        <input required type="number" min="0.1" max="30" step="0.1"
            value={weightKg} onChange={e=>setWeight(e.target.value)}/>
        <label>Service Type</label>
        <select value={serviceType} onChange={e=>setService(e.target.value)}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
        </select>
        <h3>Estimated charge: {"\u20B9"}{estimate}</h3>
        <button disabled={loading}>{loading?"Loading...":"Book Parcel"}</button>
        <p>{message}</p>
    </form>;
}
