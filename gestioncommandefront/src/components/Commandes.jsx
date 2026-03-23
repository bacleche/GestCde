
import { useEffect, useState } from "react";
import Sidebar from "../layouts/Sidebar";
import API_URL from "../services/api";
import Footer from "../layouts/Footer";
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

function Commandes() {
    const [orders, setOrders] = useState([]);
    const [riders, setRiders] = useState([]);
    const [product, setProduct] = useState("");
    const [address, setAddress] = useState("");
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [editProduct, setEditProduct] = useState("");
    const [editAddress, setEditAddress] = useState("");

    const STATUS_EN_COURS = "encours";
    const STATUS_LIVREE = "livree"; 
    
    // Charger commandes + riders
    const loadData = async () => {
        const resOrders = await fetch(`${API_URL}/commandes/`);
        const dataOrders = await resOrders.json();

        const resRiders = await fetch(`${API_URL}/riders/`);
        const dataRiders = await resRiders.json();

        setOrders(dataOrders);
        setRiders(dataRiders);
    };

    // Chargement initial des données
    useEffect(() => {
        loadData();
    }, []);

    // Créer commande (assignation auto côté backend)
    const createOrder = async () => {
        if (!product || !address) return;

        try {
            const res = await fetch(`${API_URL}/commandes/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    product,
                    address
                }),
            });

            if (!res.ok) {
                throw new Error("Erreur création");
            }

            toast.success("Commande créée avec succès");

            setProduct("");
            setAddress("");
            loadData();

        } catch (error) {
            toast.error("Erreur lors de la création");
        }
    };

    // Assignation manuelle
    const assignRider = async (orderId, riderId) => {
        await fetch(`${API_URL}/commandes/${orderId}/`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ rider: riderId }),
        });

        toast.success("Rider assigné avec succès");

        loadData();
    };

    // Changer statut
    const updateStatus = async (orderId, status) => {
        const token = localStorage.getItem("token");
        
        await fetch(`${API_URL}/commandes/${orderId}/`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${token}`,
            },
            body: JSON.stringify({ status }),
        });

        toast.success("Statut mis à jour avec succès");
        loadData();
    };

    // Mettre à jour une commande
    const updateOrder = async () => {
        if (!editProduct || !editAddress) return;

        await fetch(`${API_URL}/commandes/${selectedOrder.id}/`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                product: editProduct,
                address: editAddress,
            }),
        });

        toast.success("Commande mise à jour avec succès");

        setTimeout(() => {
            setShowEditModal(false);
        }, 1500);

        loadData(); // recharge commandes
    };
    
    // ----- Modal de modification d'une commande -----
    const openEditModal = (order) => {
        setSelectedOrder(order);
        setEditProduct(order.product);
        setEditAddress(order.address);
        setShowEditModal(true);
    };

    // Supprimer une commande
    const deleteOrder = async (orderId) => {
        // Demander confirmation avant de supprimer
            const confirmDelete = window.confirm("Supprimer cette commande ?");
            if (!confirmDelete) return;

            try {
                const token = localStorage.getItem("token");

                const res = await fetch(`${API_URL}/commandes/${orderId}/`, {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Token ${token}`,
                    },
                });

                if (!res.ok) {
                    throw new Error("Erreur suppression");
                }

                toast.success("Commande supprimée");
                loadData();

            } catch (error) {
                toast.error("Erreur lors de la suppression");
            }
    };

    return (
        <div className="container">
            <Sidebar />

            <div className="main">
                <h1>Commandes</h1>

                {/* FORMULAIRE */}
                <div className="card">
                    <h3>Ajouter une commande</h3>

                    <input
                        value={product}
                        onChange={(e) => setProduct(e.target.value)}
                        placeholder="Produit"
                    />

                    <input
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Adresse"
                    />

                    <button className="btn" onClick={createOrder}>
                        Créer
                    </button>
                </div>

                {/* LISTE */}
                <div className="card">
                    <h3>Liste des commandes</h3>

                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Produit</th>
                                <th>Adresse</th>
                                <th>Rider</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {orders.map((order) => (
                                <tr key={order.id}>
                                    <td>{order.id}</td>
                                    <td>{order.product}</td>
                                    <td>{order.address}</td>

                                    <td>
                                        {order.rider_name || "Non assigné"}
                                    </td>

                                    <td>
                                        {order.status === STATUS_EN_COURS ? "En cours" : "Livrée"}
                                    </td>

                                    <td>
                                        {/* Assignation si pas de rider */}
                                        {!order.rider && (
                                            <select
                                                onChange={(e) =>
                                                    assignRider(order.id, e.target.value)
                                                }
                                            >
                                                <option>
                                                    Choisir rider
                                                </option>
                                                {riders
                                                    .filter((r) => r.est_disponible)
                                                    .map((r) => (
                                                        <option key={r.id} value={r.id}>
                                                            {r.nom}
                                                        </option>
                                                    ))}
                                            </select>
                                        )}

                                        {order.status === STATUS_EN_COURS && order.rider &&(
                                            <button
                                                className="btn btn-success"
                                                onClick={() => updateStatus(order.id, STATUS_LIVREE)}
                                            >
                                                Livrer
                                            </button>
                                        )}

                                        {order.status === STATUS_EN_COURS && (

                                            <button style={{ margin: "10px" }} className="btn btn-danger"
                                                onClick={() => deleteOrder(order.id)}
                                            >
                                                Supprimer
                                            </button>
                                        )}
                                        <button className="btn" onClick={() => openEditModal(order)}>
                                            Modifier
                                        </button>

                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

            </div>


            {showEditModal && selectedOrder && (
                <div className="modal-overlay">
                    <div className="modal-box">

                        <div className="modal-header">
                            <h3>Modifier la commande</h3>
                            <button 
                                className="close-btn"
                                onClick={() => setShowEditModal(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="modal-body">
                            <input
                                value={editProduct}
                                onChange={(e) => setEditProduct(e.target.value)}
                                placeholder="Produit"
                            />

                            <input
                                value={editAddress}
                                onChange={(e) => setEditAddress(e.target.value)}
                                placeholder="Adresse"
                            />
                        </div>

                        <div className="modal-footer">
                            <button className="btn" onClick={updateOrder}>
                                💾 Enregistrer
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
            <Footer />

        </div>
    );
}

export default Commandes;