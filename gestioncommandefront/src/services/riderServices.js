import API_URL from "./api";

export const getRiders = async () => {
    const res = await fetch(`${API_URL}/riders/`);
    return res.json();
};