
import "../App.css"
import { Link } from "react-router-dom";
import API_URL from "../services/api";
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { ToastContainer } from "react-toastify"
import { useState } from "react";
import young_pro from "../assets/young_pro.jpg"

function Sidebar() {
    const [open , setOpen] = useState(false)
    const username = localStorage.getItem("username")

    const handleLogout = async () => {
        try {
            const token = localStorage.getItem("token")

            const res = await fetch(`${API_URL}/logout/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Token ${token}`
                }
            })

            if (!res.ok) throw new Error("Erreur logout")


            localStorage.removeItem("token")

            toast.success("Déconnexion réussie !")
            setTimeout(() => {
                window.location.href = "/"
            }, 2000)


        } catch (error) {
            console.error(error)
            toast.error("Erreur lors de la déconnexion")
        }
    }
  return (
    <>
          <button className="menu-btn" onClick={() => setOpen(!open)}>
              ☰
          </button>
      <div className={`sidebar ${open ? "open" : ""}`}>
          <h2>GestCde</h2>
 
          <Link to="/main">Dashboard</Link>
          <Link to="/commandes">Commandes</Link>
          <Link to="/riders">Riders</Link>
          <Link to="/profil">Profil</Link>
          <button className="btn btn-logout" onClick={handleLogout}>
            Deconnexion
          </button>

          <div className="sidebar-user">
              <Link to="/profil">
                  <img src={young_pro} height={50} width={50} style={{borderRadius:50}} alt="Profil" className="sidebar-avatar" />
                      <span style={{bottom:"25px"}}>{username}</span>
                   
              </Link>
          </div>
            <ToastContainer position="top-right" autoClose={3000} />
          
      </div>
      </>
  )
}

export default Sidebar