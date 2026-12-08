import {useState,useEffect} from "react";
import {useNavigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import ParcelCard from "../components/ParcelCard";
import api from "../api/axios";

export default function MyParcelsPage() {
    const [parcels,setParcels] = useState([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");
    const [filter,setFilter] = useState("All");
    const {logout} = useAuth();
    const navigate = useNavigate();

    useEffect(()=>{
        api.get("/parcels/my")
        .then(r=>setParcels(r.data))
        .catch(e=>{
            if(e.response?.status===401) {
                logout();
                navigate("/");
            } else {
                setError("Unable to load your parcels. Please try again.");
            }
        })
        .finally(()=>setLoading(false));
    },[]);

    async function cancel(trackingId) {
        const parcel = parcels.find(p=>p.trackingId===trackingId);
        try {
            const {data} = await api.patch(`/parcels/${parcel._id}/cancel`);
            setParcels(old=>old.map(p=>p._id===parcel._id?data.parcel:p));
        } catch(e) {
            setError(e.response?.data?.message || "Cancellation failed");
        }
    }

    const filtered = parcels.filter(p=>filter==="All" || p.status===filter);

    return <section>
        <h1>My Parcels</h1>
        <label>Filter by status</label>
        <select value={filter} onChange={e=>setFilter(e.target.value)}>
            {["All","booked","in-transit","out-for-delivery","delivered","cancelled"]
                .map(s=><option key={s}>{s}</option>)}
        </select>
        {loading && <p>Loading parcels...</p>}
        {error && <p className="error">{error}</p>}
        <div className="grid">
            {filtered.map(p=><ParcelCard key={p._id} {...p} onCancel={cancel}/>)}
        </div>
        {!loading && !filtered.length && <p>No parcels found.</p>}
    </section>;
}
