import {createContext,useContext,useState} from "react";

const AuthContext = createContext(null);

export function AuthProvider({children}) {
    const [customer,setCustomer] = useState(
        JSON.parse(localStorage.getItem("swiftparcel_customer") || "null")
    );
    const [token,setToken] = useState(localStorage.getItem("swiftparcel_token"));

    function login(data) {
        setCustomer(data.customer);
        setToken(data.token);
        localStorage.setItem("swiftparcel_customer",JSON.stringify(data.customer));
        localStorage.setItem("swiftparcel_token",data.token);
    }

    function logout() {
        setCustomer(null);
        setToken(null);
        localStorage.removeItem("swiftparcel_customer");
        localStorage.removeItem("swiftparcel_token");
    }

    return <AuthContext.Provider value={{
        customer,token,role:customer?.role,login,logout
    }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
