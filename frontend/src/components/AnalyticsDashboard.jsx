import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Users, Bed, DollarSign } from 'lucide-react';
import { toast } from 'react-hot-toast';

const AnalyticsDashboard = ({ token }) => {
    const [data, setData] = useState({
        totalAppointments: 0,
        totalBeds: 0,
        occupiedBeds: 0,
        bedOccupancyRate: 0,
        totalInvoices: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const response = await axios.get('http://localhost:8080/api/analytics/dashboard', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setData(response.data);
            } catch (error) {
                console.error("Error fetching analytics", error);
                toast.error("Failed to load dashboard analytics");
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, [token]);

    if (loading) {
        return <div className="p-8 text-center text-gray-500 animate-pulse">Loading Analytics...</div>;
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-blue-800">Total Appointments</CardTitle>
                    <Users className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-blue-900">{data.totalAppointments}</div>
                    <p className="text-xs text-blue-600 mt-1">All time records</p>
                </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-green-800">Total Invoices</CardTitle>
                    <DollarSign className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-green-900">{data.totalInvoices}</div>
                    <p className="text-xs text-green-600 mt-1">Generated bills</p>
                </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-purple-800">Bed Occupancy Rate</CardTitle>
                    <Activity className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-purple-900">{data.bedOccupancyRate.toFixed(1)}%</div>
                    <p className="text-xs text-purple-600 mt-1">Current utilization</p>
                </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-orange-800">Occupied Beds</CardTitle>
                    <Bed className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-orange-900">{data.occupiedBeds} / {data.totalBeds}</div>
                    <p className="text-xs text-orange-600 mt-1">Patients admitted</p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AnalyticsDashboard;
