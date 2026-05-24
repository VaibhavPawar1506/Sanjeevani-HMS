import React, { useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw } from 'lucide-react';
import { toast } from 'react-hot-toast';

const AiSummaryView = ({ consultationId, token }) => {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(false);

    const generateSummary = async (regenerate = false) => {
        setLoading(true);
        try {
            const response = await axios.post(
                `http://localhost:8080/api/ai/consultations/${consultationId}/summary?regenerate=${regenerate}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSummary(response.data);
            toast.success("AI Summary generated successfully!");
        } catch (error) {
            console.error("Failed to generate AI Summary", error);
            toast.error(error.response?.data?.message || "Failed to generate AI summary.");
        } finally {
            setLoading(false);
        }
    };

    if (!summary && !loading) {
        return (
            <div className="flex justify-center p-4">
                <Button onClick={() => generateSummary(false)} className="bg-purple-600 hover:bg-purple-700">
                    ✨ Generate AI Assistant Summary
                </Button>
            </div>
        );
    }

    return (
        <Card className="mt-6 border-purple-200 shadow-md">
            <CardHeader className="bg-purple-50 flex flex-row items-center justify-between">
                <CardTitle className="text-purple-800 flex items-center gap-2">
                    ✨ AI Consultation Summary
                </CardTitle>
                <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => generateSummary(true)} 
                    disabled={loading}
                    className="text-purple-600 border-purple-300"
                >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                    Regenerate
                </Button>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
                {loading ? (
                    <div className="flex justify-center p-6"><Loader2 className="h-8 w-8 animate-spin text-purple-600" /></div>
                ) : summary ? (
                    <>
                        <div>
                            <h3 className="font-semibold text-gray-700">Patient Friendly Summary</h3>
                            <p className="text-gray-600 text-sm mt-1">{summary.patientFriendlySummary}</p>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-700">Disease Explanation</h3>
                            <p className="text-gray-600 text-sm mt-1">{summary.diseaseExplanation}</p>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-700">Medicine Instructions</h3>
                            <p className="text-gray-600 text-sm mt-1">{summary.medicineInstructions}</p>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-700">Precautions & Diet</h3>
                            <p className="text-gray-600 text-sm mt-1">{summary.precautionsAndDiet}</p>
                        </div>
                        {summary.dischargeCertificate && (
                            <div className="bg-blue-50 p-4 rounded-md border border-blue-100">
                                <h3 className="font-semibold text-blue-800">Discharge Certificate</h3>
                                <p className="text-blue-700 text-sm mt-1 whitespace-pre-wrap">{summary.dischargeCertificate}</p>
                            </div>
                        )}
                    </>
                ) : null}
            </CardContent>
        </Card>
    );
};

export default AiSummaryView;
