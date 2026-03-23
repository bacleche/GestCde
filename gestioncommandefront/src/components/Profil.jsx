import React from 'react'
import Sidebar from '../layouts/Sidebar'
import { useEffect ,useState } from "react";
import API_URL from "../services/api";
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import Footer from '../layouts/Footer';

function Profil() {
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [oldPassword, setOldPassword] = useState("")
    const [newPassword, setNewPassword] = useState("")

    // Récupération du token d'authentification
    const token = localStorage.getItem("token")

    // Récupération des informations de l'utilisateur connecté
    useEffect(() => {
        fetch(`${API_URL}/moi/`, {
            headers: {
                "Authorization": `Token ${token}`
            }
        })
            .then(res => res.json())
            .then(data => {
                setUsername(data.username)
                setEmail(data.email)
            })
    }, [])

    // Fonction de changement de mot de passe

    const handleChangePassword = async () => {
        try {
            const res = await fetch(`${API_URL}/change-password/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Token ${token}`
                },
                body: JSON.stringify({
                    old_password: oldPassword,
                    new_password: newPassword
                })
            })

            const data = await res.json()

            if (!res.ok) {
                toast.error(data.error)
                return
            }

            toast.success("Mot de passe modifié ✅")

        } catch (error) {
            console.error(error)
            toast.error("Erreur serveur")
        }
    }

    
    return (
        <div className="container">

            <Sidebar />
            <div className="main">
                <h1>Profil</h1>

                <div className="card">
                    <input type="text" value={username} readOnly />
                    <input type="email" value={email} readOnly />

                    <hr />

                    <input
                        type="password"
                        placeholder="Ancien mot de passe"
                        onChange={(e) => setOldPassword(e.target.value)}
                    />

                    <input
                        type="password"
                        placeholder="Nouveau mot de passe"
                        onChange={(e) => setNewPassword(e.target.value)}
                    />

                    <button className="btn" onClick={handleChangePassword}>
                        Modifier mot de passe
                    </button>
                </div>
            </div>
            <Footer />

        </div>
    )
}

export default Profil