'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../api/axios'; 
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function DashboardPage() {
  const router = useRouter();
  const [prescriptions, setPrescriptions] = useState<any[]>([]); 
  const [userRole, setUserRole] = useState<string>('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [metrics, setMetrics] = useState({
    totalDoctors: 0,
    totalPatients: 0,
    totalPrescriptions: 0,
    pendingPrescriptions: 0,
    consumedPrescriptions: 0,
    seriesByDay: []
  });

  useEffect(() => {
    const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
    let currentRole = '';

    if (token) {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(window.atob(base64));
        currentRole = payload.role;
        setUserRole(currentRole);
      } catch (error) {
        console.error('Error al decodificar token:', error);
      }
    }

    if (currentRole === 'ADMIN') {
      cargarMetricas();
      cargarRecetas(); 
    } else {
      cargarRecetas();
    }
  }, []);

  const cargarRecetas = async () => {
    try {
      const respuesta = await api.get('/prescriptions/my-prescriptions');
      setPrescriptions(respuesta.data);
    } catch (error) {
      console.error('Error al traer las recetas:', error);
    }
  };

  const cargarMetricas = async () => {
    try {
      const params = new URLSearchParams();
      if (fromDate) params.append('from', fromDate);
      if (toDate) params.append('to', toDate);

      const respuesta = await api.get(`/prescriptions/metrics?${params.toString()}`);
      setMetrics(respuesta.data);
    } catch (error) {
      console.error('Error al traer las métricas:', error);
    }
  };

  // ==================== FUNCIONES ====================
  const handleDownloadPDF = async (id: string) => {
    try {
      const response = await api.get(`/prescriptions/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `receta-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Error al generar el PDF.');
    }
  };

  const handleMarkAsConsumed = async (id: string) => {
    if (!confirm('¿Estás seguro de marcar esta receta como CONSUMIDA?')) return;

    try {
      await api.patch(`/prescriptions/${id}/consume`);
      alert('✅ Receta marcada como consumida');
      cargarRecetas(); // Recargar tabla
    } catch (error: any) {
      console.error(error);
      alert('Error al actualizar el estado');
    }
  };
  // ===================================================

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen text-black">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-blue-900">
            {userRole === 'ADMIN' ? 'Panel de Administración' : 'Mi Panel Nutrabiotics'}
          </h1>
          <button onClick={handleLogout} className="bg-red-500 text-white px-6 py-2 rounded-lg font-bold">
            Cerrar Sesión
          </button>
        </div>

        {/* ==================== SECCIÓN ADMIN ==================== */}
        {userRole === 'ADMIN' && (
          <>
            <div className="bg-white p-6 rounded-xl shadow-sm border mb-6 flex gap-4 items-end">
              <div>
                <label className="block text-xs font-bold mb-1 uppercase">Desde:</label>
                <input 
                  type="date" 
                  className="border p-2 rounded" 
                  value={fromDate} 
                  onChange={(e) => setFromDate(e.target.value)} 
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1 uppercase">Hasta:</label>
                <input 
                  type="date" 
                  className="border p-2 rounded" 
                  value={toDate} 
                  onChange={(e) => setToDate(e.target.value)} 
                />
              </div>
              <button onClick={cargarMetricas} className="bg-blue-600 text-white px-6 py-2 rounded font-bold">Filtrar</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white p-6 rounded-xl border-l-4 border-blue-500 shadow-sm">
                <h3 className="text-gray-400 text-xs font-bold uppercase">Pacientes</h3>
                <p className="text-3xl font-black">{metrics.totalPatients}</p>
              </div>
              <div className="bg-white p-6 rounded-xl border-l-4 border-green-500 shadow-sm">
                <h3 className="text-gray-400 text-xs font-bold uppercase">Médicos</h3>
                <p className="text-3xl font-black">{metrics.totalDoctors}</p>
              </div>
              <div className="bg-white p-6 rounded-xl border-l-4 border-purple-500 shadow-sm">
                <h3 className="text-gray-400 text-xs font-bold uppercase">Recetas</h3>
                <p className="text-3xl font-black">{metrics.totalPrescriptions}</p>
              </div>
            </div>

            {/* Gráfico */}
            <div className="bg-white p-6 rounded-xl shadow-sm border mb-8">
              <h2 className="text-xl font-bold mb-6 text-gray-800">Recetas por Día</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.seriesByDay}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {/* ==================== TABLA DE RECETAS ==================== */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="p-6 border-b bg-gray-50 flex justify-between items-center">
            <h2 className="text-xl font-bold">
              {userRole === 'ADMIN' ? 'Historial Global' : 'Mis Prescripciones'}
            </h2>
            {userRole === 'MEDICO' && (
              <Link href="/dashboard/nueva-receta">
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold">+ Crear Receta</button>
              </Link>
            )}
          </div>
          
          <div className="p-6">
            <table className="w-full text-left">
              <thead className="text-xs text-gray-400 uppercase font-bold border-b">
                <tr>
                  <th className="pb-4">Estado</th>
                  <th className="pb-4">Notas</th>
                  <th className="pb-4">Items</th>
                  <th className="pb-4 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {prescriptions.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 transition">
                    <td className="py-4">
                      <span className={`px-3 py-1 rounded text-xs font-bold ${
                        r.status === 'CONSUMED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {r.status || 'PENDING'}
                      </span>
                    </td>
                    <td className="py-4 text-sm text-gray-600">{r.notes || '---'}</td>
                    <td className="py-4 text-sm">
                      {r.items?.map((it: any) => it.name).join(', ') || '---'}
                    </td>
                    <td className="py-4 text-center">
                      <div className="flex gap-2 justify-center flex-wrap">
                        <button 
                          onClick={() => handleDownloadPDF(r.id)}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium"
                        >
                          📄 PDF
                        </button>

                        {userRole === 'PACIENTE' && r.status !== 'CONSUMED' && (
                          <button 
                            onClick={() => handleMarkAsConsumed(r.id)}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm font-medium"
                          >
                            ✓ Consumida
                          </button>
                        )}

                        {userRole === 'PACIENTE' && r.status === 'CONSUMED' && (
                          <span className="bg-gray-500 text-white px-4 py-2 rounded-lg text-sm font-medium">
                            ✓ Consumida
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {prescriptions.length === 0 && (
              <p className="text-center py-10 text-gray-400">No tienes prescripciones aún.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}