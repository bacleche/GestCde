import API_URL from "./api";

export const getCommandes = async () => {
    const res = await fetch(`${API_URL}/commandes/`);
    return res.json();
};

export const createCommande = async (data) => {
    const res = await fetch(`${API_URL}/commandes/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    return res.json();
};

export const assignCommande = async (id, riderId) => {
    const res = await fetch(`${API_URL}/commandes/${id}/`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ rider: riderId }),
    });

    return res.json();
};