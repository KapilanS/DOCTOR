import { useEffect, useState } from 'react';
import { useConversation } from '@elevenlabs/react';
import axios from 'axios';
import { Mic, MicOff, Calendar, Phone, Mail, CheckCircle, Clock } from 'lucide-react';

interface Appointment {
    id: number;
    name: string;
    dob: string;
    phone: string;
    email: string;
    status: 'pending' | 'confirmed' | 'rescheduled' | 'cancelled';
    created_at: string;
}

export default function App() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);

    const conversation = useConversation({
        onConnect: () => console.log('Connected'),
        onDisconnect: () => {
            console.log('Disconnected');
            fetchAppointments();
        },
        onError: (error: any) => console.error('Error:', error),
    });

    const fetchAppointments = async () => {
        try {
            const response = await axios.get('http://localhost:8000/api/appointments/');
            setAppointments(response.data);
        } catch (error) {
            console.error('Failed to fetch appointments:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
        const interval = setInterval(fetchAppointments, 5000);
        return () => clearInterval(interval);
    }, []);

    const startConversation = async () => {
        try {
            await navigator.mediaDevices.getUserMedia({ audio: true });
            const response = await axios.get('http://localhost:8000/api/get-signed-url/');
            await conversation.startSession({
                signedUrl: response.data.signed_url,
            });
        } catch (error) {
            console.error('Failed to start conversation:', error);
            alert('Could not start voice session. Check if backend is running and credentials are set.');
        }
    };

    const stopConversation = async () => {
        await conversation.endSession();
    };

    return (
        <div className="dashboard">
            <header className="header">
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 700, background: 'linear-gradient(to right, #6366f1, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        HealthMate
                    </h1>
                    <p style={{ color: 'var(--text-muted)' }}>AI-Powered Appointment Assistant</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        className="btn-primary"
                        onClick={conversation.status === 'connected' ? stopConversation : startConversation}
                    >
                        {conversation.status === 'connected' ? (
                            <><MicOff size={20} /> Stop Conversation</>
                        ) : (
                            <><Mic /> Start Call</>
                        )}
                    </button>
                </div>
            </header>

            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Calendar size={24} color="var(--primary)" /> Recent Appointments
                    </h2>
                    {loading && <div className="pulse"></div>}
                </div>

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>PATIENT</th>
                                <th>CONTACT</th>
                                <th>DOB</th>
                                <th>STATUS</th>
                                <th>BOOKED ON</th>
                            </tr>
                        </thead>
                        <tbody>
                            {appointments.map((apt) => (
                                <tr key={apt.id}>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{apt.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ID: #{apt.id}</div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                                            <Phone size={14} /> {apt.phone}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                                            <Mail size={14} /> {apt.email}
                                        </div>
                                    </td>
                                    <td>{apt.dob}</td>
                                    <td>
                                        <span className={`status status-${apt.status}`}>
                                            {apt.status === 'confirmed' ? <CheckCircle size={12} style={{ marginRight: 4 }} /> : <Clock size={12} style={{ marginRight: 4 }} />}
                                            {apt.status}
                                        </span>
                                    </td>
                                    <td>{new Date(apt.created_at).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="conv-ai-container">
                {conversation.status === 'connected' && (
                    <div className="voice-status">
                        <div className="pulse"></div>
                        Agent is listening...
                    </div>
                )}
            </div>
        </div>
    );
}
