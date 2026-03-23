import React, { useEffect, useState } from 'react'
import Sidebar from '../layouts/Sidebar'
import Footer from '../layouts/Footer'
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import API_URL from '../services/api'
import * as XLSX from "xlsx"
import { saveAs } from "file-saver"

function Dashboard() {
    const [stats, setStats] = useState({
        total_commandes: 0,
        commandes_en_cours: 0,
        commandes_livrees: 0,
        riders_disponibles: 0
    })

    // Couleurs camembert
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

    // Récupérer les stats depuis l’API
    useEffect(() => {
        const token = localStorage.getItem('token')

        fetch(`${API_URL}/stats/`, {
            headers: { "Authorization": `Token ${token}` }
        })
            .then(res => res.json())
            .then(data => setStats(data))
            .catch(err => console.error(err))
    }, [])

    // Préparer données camembert
    const pieData = [
        { name: 'Commandes en cours', value: stats.commandes_en_cours },
        { name: 'Commandes livrées', value: stats.commandes_livrees }
    ]

    // Préparer données bar chart
    const barData = [
        { name: 'Total commandes', value: stats.total_commandes },
        { name: 'Riders disponibles', value: stats.riders_disponibles }
    ]


    const exportToExcel = () => {
        const data = [
            {
                "Total commandes": stats.total_commandes,
                "Commandes en cours": stats.commandes_en_cours,
                "Commandes livrées": stats.commandes_livrees,
                "Riders disponibles": stats.riders_disponibles
            }
        ]

        const worksheet = XLSX.utils.json_to_sheet(data)
        const workbook = XLSX.utils.book_new()

        XLSX.utils.book_append_sheet(workbook, worksheet, "Stats")

        const excelBuffer = XLSX.write(workbook, {
            bookType: "xlsx",
            type: "array"
        })

        // Créer un Blob à partir du buffer Excel et déclencher le téléchargement
        const fileData = new Blob([excelBuffer], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        })

        saveAs(fileData, "dashboard_stats.xlsx")
    }

    return (
        <div className="container">
            <Sidebar />

            <div className="main">
                <h1>Dashboard</h1>
                

                <div className="card">
                    <h3>Commandes</h3>
                    
                    <PieChart width={300} height={300}>
                        <Pie
                            data={pieData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            label
                        >
                            {pieData.map((entry, index) => (
                                <Cell key={index} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>

                    <button className="btn"  onClick={exportToExcel}>
                        Exporter en Excel
                    </button>
                </div>

                <div className="card">
                    <h3>Statistiques globales</h3>
                    <BarChart width={400} height={300} data={barData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="value" fill="#f97316" />
                    </BarChart>
                </div>

            </div>

            <Footer />
        </div>
    )
}

export default Dashboard