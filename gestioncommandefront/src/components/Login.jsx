import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_URL from "../services/api";
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { ToastContainer } from "react-toastify";
import Footer from "../layouts/Footer";


function Login() {
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")

    const handleLogin = async () => {
        try {
            const res = await fetch(`${API_URL}/login/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username,
                    password
                })
            })

            // verification du status pour voir probleme de connexion
            console.log("STATUS:", res.status)

            const data = await res.json()
            console.log("DATA:", data)

            // Fin verification

            if (!res.ok) {
                toast.error(data.error || "Erreur serveur")
                return
            }

            localStorage.setItem("token", data.token)
            localStorage.setItem("username", data.username)
            
            toast.success(`Bienvenue à vous ${data.username} !`)
            setTimeout(() => {
                window.location.href = "/main"
            }, 2000)
        } catch (error) {
            console.error("ERREUR:", error)
            toast.error("Erreur lors de la connexion")
            
        }
    }
    return (
        <div className="main" style={{ margin: "auto", maxWidth: "400px" }}>
            <div className="card">
                <h2>Connexion</h2>
                <input onChange={(e) => setUsername(e.target.value)} placeholder="Nom d'utilisateur" />
                <input onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Mot de passe" />
                <button className="btn" onClick={handleLogin}>Se connecter</button>
            </div>
            <ToastContainer />
            <Footer />
        </div>
        
    );
}

export default Login;