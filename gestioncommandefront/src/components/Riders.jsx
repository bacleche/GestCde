import { useEffect, useState } from "react";
import Sidebar from "../layouts/Sidebar";
import API_URL from "../services/api";
import Footer from "../layouts/Footer";
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

function Riders() {
    const [nom, setNom] = useState("");
    const [message, setMessage] = useState("");
    const [est_disponible, setEstDisponible] = useState("Disponible");
    const [riders, setRiders] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [selectedRider, setSelectedRider] = useState(null);
    const [error, setError] = useState("");
    const [showEditModal, setShowEditModal] = useState(false);
    const [editName, setEditName] = useState("");
    const [showViewModal, setShowViewModal] = useState(false);

    // Charger les riders
    const loadRiders = async () => {
        const res = await fetch(`${API_URL}/riders/`);
        const data = await res.json();
        setRiders(data);
    };

    // OUverture de la modal de modification d'un rider
    const openEditModal = (rider) => {
        setSelectedRider(rider);
        setEditName(rider.nom); // pré-remplir
        setShowEditModal(true);
    };

    // chargement des riders
    useEffect(() => {
        loadRiders();
    }, []);

    // Effacer le message après 3 secondes
    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => {
                setMessage("");
            }, 3000);

            return () => clearTimeout(timer);
        }
    }, [message]);

    // Fonction d'ajout d'un rider
    const addRider = async () => {
        if (!nom) return;

        const newRider = {
            nom: nom,
            est_disponible: est_disponible === "Disponible"
        };

        await fetch(`${API_URL}/riders/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newRider),
        });
        toast.success("Rider ajouté avec succès");
        setNom("");
        setEstDisponible("Disponible");
        loadRiders();
        
        
    };

    // Fonction de mise à jour d'un rider

    const updateRider = async () => {
        if (!editName) return;

        await fetch(`${API_URL}/riders/${selectedRider.id}/`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                nom: editName,
            }),
        });

        toast.success("Rider modifié avec succès");
        setTimeout(() => {
            setShowEditModal(false);
        }, 1500);

        loadRiders();
    };


    // Suppression d'un rider
    const deleteRider = async () => {
        try {
            const res = await fetch(`${API_URL}/riders/${selectedRider.id}/`, {
                method: "DELETE",
            });

            const data = await res.json();

            if (!res.ok) {
                toast.error(data.error || "Erreur serveur");
                return;
            }
            toast.success("Rider supprimé avec succès");
            setShowModal(false);
            setError("");
            loadRiders();

        } catch (err) {
            toast.error("Erreur serveur");
        }
    };

    // OUverture de la modal de confirmation de suppression
    const openDeleteModal = (rider) => {
        setSelectedRider(rider);
        setShowModal(true);
    };

    // ouverture de la modal de visualisation d'un rider
    const openViewModal = (rider) => {
        setSelectedRider(rider);
        setShowViewModal(true);
    };

    return (
        <div className="container">
            <Sidebar />
            <div className="main">
                <h1>Riders</h1>

                <div className="card">
                    <h3>Ajouter un rider</h3>
                    <input
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                        placeholder="Nom du rider"
                    />
                    <select
                        value={est_disponible}
                        onChange={(e) => setEstDisponible(e.target.value)}
                    >
                        <option value="Disponible">Disponible</option>
                        <option value="Indisponible">Indisponible</option>
                    </select>
                    <button className="btn" onClick={addRider}>Ajouter</button>
                </div>
                {message && (
                    <div className="alert">
                        <span>{message}</span>
                        <button className="close-btn" onClick={() => setMessage("")}>
                            ✖
                        </button>
                    </div>
                )}
                <div className="card">
                    <h3>Liste des riders</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Nom</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {riders.map((rider) => (
                                <tr key={rider.id}>
                                    <td>{rider.nom}</td>
                                    <td>{rider.est_disponible ? "🟢 Disponible" : "🔴 Occupé"}</td>
                                    <td>
                                        <button className="btn"  onClick={() => openEditModal(rider)}>
                                            Modifier
                                        </button>
                                        <button style={{ margin: "10px" }} className="btn btn-danger" onClick={() => openDeleteModal(rider)}>
                                            Supprimer
                                        </button>
                                        <button className="btn"  onClick={() => openViewModal(rider)}>
                                            Voir
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-box danger">

                        <div className="modal-header">
                            <h3>Confirmation</h3>
                            <button
                                className="close-btn"
                                onClick={() => setShowModal(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="modal-body">
                            <p>
                                Voulez-vous vraiment supprimer ce rider ?
                            </p>

                            <p className="warning-text">
                                Cette action est irréversible.
                            </p>

                            {error && <p className="error">{error}</p>}
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn btn-danger"
                                onClick={deleteRider}
                            >
                                 Supprimer
                            </button>

                            <button
                                className="btn"
                                onClick={() => setShowModal(false)}
                            >
                                Annuler
                            </button>
                        </div>

                    </div>
                </div>
            )}

            {showEditModal && (
                <div className="modal-overlay">
                    <div className="modal-box">

                        <div className="modal-header">
                            <h3>Modifier le rider</h3>
                            <button
                                className="close-btn"
                                onClick={() => setShowEditModal(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="modal-body">
                            <input
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                placeholder="Nom du rider"
                            />
                        </div>

                        <div className="modal-footer">
                            <button className="btn" onClick={updateRider}>
                                Enregistrer
                            </button>

                            <button
                                className="btn btn-danger"
                                onClick={() => setShowEditModal(false)}
                            >
                                Annuler
                            </button>
                        </div>

                    </div>
                </div>
            )}


            {showViewModal && selectedRider && (
                <div className="modal-overlay">
                    <div className="modal-box">

                        <div className="modal-header">
                            <h3>Détails du rider</h3>
                            <button
                                className="close-btn"
                                onClick={() => setShowViewModal(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="modal-body">

                            <p><strong>Nom :</strong> {selectedRider.nom}</p>

                            <p>
                                <strong>Status :</strong>{" "}
                                <span className={selectedRider.est_disponible ? "status-dispo" : "status-busy"}>
                                    {selectedRider.est_disponible ? "🟢 Disponible" : "🔴 Occupé"}
                                </span>
                            </p>

                            <p>
                                <strong>Nombre de commandes :</strong>{" "}
                                {selectedRider.commandes_count}
                            </p>

                            <h4 style={{ marginTop: "15px" }}>Commandes</h4>

                            {selectedRider.commandes.length === 0 ? (
                                <p className="empty">Aucune commande</p>
                            ) : (
                                <ul className="order-list">
                                    {selectedRider.commandes.map((c) => (
                                        <li key={c.id}>
                                            <span>#{c.id} - {c.product}</span>
                                            <span className={c.status === "livree" ? "badge-success" : "badge-pending"}>
                                                {c.status}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn"
                                onClick={() => setShowViewModal(false)}
                            >
                                Fermer
                            </button>
                        </div>

                    </div>
                </div>
            )}

            <Footer />

        </div>
        
    );
}

export default Riders;