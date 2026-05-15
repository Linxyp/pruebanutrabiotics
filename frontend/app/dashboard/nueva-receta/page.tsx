'use client';
import { useState, useEffect } from 'react';
import api from '../../../api/axios'; 
import { useRouter } from 'next/navigation';

export default function NuevaReceta() {
  const router = useRouter();
  
  
  const [patients, setPatients] = useState<any[]>([]);
  const [patientId, setPatientId] = useState(''); 
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([{ name: '', dosage: '' }]); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/prescriptions/patients/list') 
      .then(res => {
        if(res.data && res.data.length > 0) {
          setPatients(res.data);
          setPatientId(res.data[0].id); 
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error cargando pacientes:', err);
        setLoading(false);
      });
  }, []);

  const addItem = () => setItems([...items, { name: '', dosage: '' }]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId) return alert('Por favor, selecciona un paciente.');

    try {
      await api.post('/prescriptions', { patientId, notes, items });
      alert('¡Receta guardada con éxito!');
      router.push('/dashboard');
    } catch (err: any) {
      console.error(err);
      alert('Error al guardar: ' + (err.response?.data?.message || 'Error desconocido'));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-black">
      <div className="max-w-2xl mx-auto bg-white shadow-xl rounded-2xl p-8 border">
        <h2 className="text-3xl font-bold text-blue-900 mb-6 border-b pb-4">Nueva Prescripción</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Seleccionar Paciente</label>
            <select 
              className="w-full p-3 border rounded-lg bg-white text-black border-gray-300 focus:ring-2 focus:ring-blue-500" 
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              required
            >
              <option value="" disabled>-- Seleccione un paciente --</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.email})
                </option>
              ))}
            </select>
            {patients.length === 0 && !loading && (
              <p className="text-red-500 text-xs mt-2 font-bold">⚠️ No se encontraron pacientes en la base de datos.</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Instrucciones Médicas</label>
            <textarea 
              className="w-full p-3 border rounded-lg text-black focus:ring-2 focus:ring-blue-500 outline-none border-gray-300" 
              rows={3}
              placeholder="Ej: Tomar preferiblemente en ayunas..."
              onChange={(e) => setNotes(e.target.value)}
              required
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700">Medicamentos y Dosis</label>
            {items.map((item, index) => (
              <div key={index} className="flex gap-3">
                <input 
                  placeholder="Medicamento (ej: Zinc)" 
                  className="flex-1 p-3 border rounded-lg text-black border-gray-300"
                  value={item.name}
                  onChange={(e) => {
                    const newItems = [...items];
                    newItems[index].name = e.target.value;
                    setItems(newItems);
                  }}
                  required
                />
                <input 
                  placeholder="Dosis (ej: 50mg/día)" 
                  className="w-40 p-3 border rounded-lg text-black border-gray-300"
                  value={item.dosage}
                  onChange={(e) => {
                    const newItems = [...items];
                    newItems[index].dosage = e.target.value;
                    setItems(newItems);
                  }}
                  required
                />
              </div>
            ))}
            <button type="button" onClick={addItem} className="text-blue-600 text-sm font-bold hover:underline">
              + Agregar otro medicamento
            </button>
          </div>

          <div className="flex gap-4 pt-6">
            <button type="button" onClick={() => router.back()} className="flex-1 px-6 py-3 border rounded-lg font-bold text-gray-600 hover:bg-gray-100 transition">Cancelar</button>
            <button type="submit" className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 shadow-lg transition">Guardar Receta</button>
          </div>
        </form>
      </div>
    </div>
  );
}