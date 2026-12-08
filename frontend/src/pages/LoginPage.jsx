import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import api from "../api/axios";

export default function LoginPage() {
    const [email,setEmail] = useState("");
    const [password,setPassword] = useState("");
    const [error,setError] = useState("");
    const [loading,setLoading] = useState(false);
    const {login} = useAuth();
    const navigate = useNavigate();

    async function submit(e) {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const {data} = await api.post("/auth/login",{email,password});
            login(data);
            navigate(data.customer.role==="agent"?"/agent":"/my-parcels");
        } catch(e) {
            setError(e.response?.data?.message || "Login failed");
        } finally {
            setLoading(false);
        }
    }

    return <form className="form card" onSubmit={submit}>
        <h1>Welcome to SwiftParcel</h1>
        <p>Courier booking and tracking system</p>
        <label>Email</label>
        <input type="email" required value={email}
            onChange={e=>setEmail(e.target.value)}/>
        <label>Password</label>
        <input type="password" required value={password}
            onChange={e=>setPassword(e.target.value)}/>
        {error && <p className="error">{error}</p>}
        <button disabled={loading}>{loading?"Signing in...":"Login"}</button>
    </form>;
}
