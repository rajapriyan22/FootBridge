import React, { useState, useEffect } from 'react';
import { 
  Truck, CheckCircle2, Clock, KeyRound, 
  MapPin, Phone, Building2, AlertCircle 
} from 'lucide-react';
import api from '../../../services/api';
import { PickupTaskCard } from '../../../components/cards/PickupTaskCard';
import { ConfirmationModal } from '../../../components/common/ConfirmationModal';

export const CollectorTasksView = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ACTIVE');

  // Delivery Modal
  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [deliveryNotes, setDeliveryNotes] = useState('Delivered to reception kitchen staff');
  const [deliveryLoading, setDeliveryLoading] = useState(false);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/pickups/my-tasks');
      if (res.data?.data) {
        setTasks(res.data.data);
      }
    } catch (err) {
      console.warn('Error fetching collector tasks:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleAcceptTask = async (taskId) => {
    try {
      await api.post(`/pickups/${taskId}/accept`);
      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not accept task');
    }
  };

  const handleMarkInTransit = async (taskId) => {
    try {
      await api.post(`/pickups/${taskId}/in-transit`);
      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update status');
    }
  };

  const handleOpenDelivery = (task) => {
    setSelectedTask(task);
    setDeliveryModalOpen(true);
  };

  const handleConfirmDelivery = async () => {
    if (!selectedTask) return;
    setDeliveryLoading(true);
    try {
      await api.post('/pickups/confirm-delivery', {
        pickupAssignmentId: selectedTask.id,
        quantityDelivered: selectedTask.quantity,
        conditionNotes: deliveryNotes,
      });
      setDeliveryModalOpen(false);
      fetchTasks();
      alert('Delivery confirmed! Thank you for safely transporting surplus food.');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to confirm delivery');
    } finally {
      setDeliveryLoading(false);
    }
  };

  const filtered = tasks.filter((t) => {
    if (activeTab === 'ACTIVE') return t.status !== 'DELIVERED' && t.status !== 'FAILED';
    if (activeTab === 'COMPLETED') return t.status === 'DELIVERED';
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Assigned Food Pickups</h1>
          <p className="text-xs text-slate-500 mt-1">
            Section 11: Collect food using OTP handover and deliver safely to recipient organizations.
          </p>
        </div>

        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setActiveTab('ACTIVE')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
              activeTab === 'ACTIVE' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            Active Tasks ({tasks.filter((t) => t.status !== 'DELIVERED' && t.status !== 'FAILED').length})
          </button>
          <button
            onClick={() => setActiveTab('COMPLETED')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
              activeTab === 'COMPLETED' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            Delivered ({tasks.filter((t) => t.status === 'DELIVERED').length})
          </button>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 text-slate-400">
          <Truck className="w-12 h-12 mx-auto mb-3 opacity-30 text-indigo-500" />
          <h4 className="font-bold text-slate-800 text-sm">No tasks in this tab</h4>
          <p className="text-xs text-slate-400 mt-1">When your affiliated NGO assigns you a pickup, it will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((task) => (
            <PickupTaskCard
              key={task.id}
              task={task}
              onAccept={handleAcceptTask}
              onMarkInTransit={handleMarkInTransit}
              onConfirmDelivery={handleOpenDelivery}
            />
          ))}
        </div>
      )}

      {/* Delivery Confirmation Modal */}
      <ConfirmationModal
        isOpen={deliveryModalOpen}
        onClose={() => setDeliveryModalOpen(false)}
        onConfirm={handleConfirmDelivery}
        title="Confirm Delivery to NGO"
        confirmText="Confirm Food Delivered"
        confirmVariant="emerald"
        loading={deliveryLoading}
      >
        {selectedTask && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600">
              Confirm that you have safely arrived at <strong>{selectedTask.ngoOrgName}</strong> ({selectedTask.ngoAddress}) and delivered the food surplus.
            </p>

            <div className="p-3 bg-emerald-50 rounded-xl text-xs text-emerald-800 border border-emerald-200">
              <span className="font-bold">{selectedTask.foodName} ({selectedTask.quantity} {selectedTask.unit})</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Handover Notes</label>
              <input
                type="text"
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </ConfirmationModal>
    </div>
  );
};
