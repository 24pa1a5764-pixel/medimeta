import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Package, 
  FileCheck2, 
  Truck, 
  RefreshCw,
  FileText
} from 'lucide-react';

interface OrderItem {
  id: string;
  medicineName: string;
  quantity: number;
  unitPrice: number;
}

interface Order {
  id: string;
  patientId: string;
  pharmacyId: string;
  status: string;
  deliveryStatus?: string;
  totalPrice: number;
  deliveryAddress?: string;
  createdAt: string;
  patient: {
    name: string;
    email: string;
    phone?: string;
  };
  items: OrderItem[];
}

export const PharmacistDashboard: React.FC = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Local medicine stock simulator
  const [medCatalog] = useState([
    { name: 'Metformin', price: 12.50, stock: 240, rxRequired: true },
    { name: 'Lisinopril', price: 18.90, stock: 180, rxRequired: true },
    { name: 'Amoxicillin', price: 22.00, stock: 95, rxRequired: true },
    { name: 'Ibuprofen', price: 6.20, stock: 450, rxRequired: false },
    { name: 'Paracetamol', price: 4.80, stock: 500, rxRequired: false },
  ]);

  const fetchOrders = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch('/api/pharmacy/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const handleUpdateOrderStatus = async (id: string, status: string, deliveryStatus: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/pharmacy/orders/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status, deliveryStatus })
      });
      if (res.ok) {
        await fetchOrders();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2">
            <Package className="text-blue-400 w-8 h-8" />
            MediMeta Rx Pharmacy Hub
          </h1>
          <p className="text-gray-400 mt-1">Verify patient prescriptions, update local medicine pricing stock, and fulfill delivery orders.</p>
        </div>
        <button
          onClick={fetchOrders}
          className="flex items-center gap-1.5 px-4 py-2 text-sm bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 text-gray-300 transition-all"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Incoming Orders</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">
              {orders.filter(o => o.status === 'PLACED').length}
            </h3>
          </div>
          <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Dispached Deliveries</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">
              {orders.filter(o => o.deliveryStatus === 'DISPATCHED').length}
            </h3>
          </div>
          <div className="p-3 bg-yellow-500/10 rounded-xl text-yellow-400">
            <Truck className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Catalog Items</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{medCatalog.length}</h3>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Fulfill Rate</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">100%</h3>
          </div>
          <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
            <FileCheck2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Order fulfillment lists */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
          <h2 className="text-xl font-bold text-white border-b border-white/5 pb-3">Delivery Fulfillment Queue</h2>
          {loading && orders.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">Checking incoming orders...</p>
          ) : orders.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">No patient orders placed yet.</p>
          ) : (
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.id} className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-white">Order: #{order.id.slice(0, 8)}</span>
                      <span className="text-gray-400 ml-2">Patient: {order.patient.name} ({order.patient.phone || 'No phone'})</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded font-bold uppercase ${
                      order.status === 'DELIVERED' 
                        ? 'bg-emerald-500/10 text-emerald-400' 
                        : order.status === 'DISPATCHED' 
                        ? 'bg-yellow-500/10 text-yellow-500' 
                        : 'bg-blue-500/10 text-blue-400'
                    }`}>
                      {order.status}
                    </span>
                  </div>

                  {/* Items */}
                  <div className="bg-slate-900/50 p-3 rounded-lg border border-white/5 space-y-1.5">
                    {order.items.map(item => (
                      <div key={item.id} className="flex justify-between text-xs text-gray-300">
                        <span>{item.medicineName} (x{item.quantity})</span>
                        <span>${(item.unitPrice * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="border-t border-white/5 pt-1.5 flex justify-between text-xs font-bold text-white">
                      <span>Total Price</span>
                      <span>${order.totalPrice?.toFixed(2)}</span>
                    </div>
                  </div>

                  {order.deliveryAddress && (
                    <p className="text-[10px] text-gray-400">📍 Destination: {order.deliveryAddress}</p>
                  )}

                  {/* Fulfill actions */}
                  {order.status === 'PLACED' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateOrderStatus(order.id, 'PREPARED', 'PREPARED')}
                        className="flex-1 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs transition-colors"
                      >
                        Approve & Pack Order
                      </button>
                      <button
                        onClick={() => handleUpdateOrderStatus(order.id, 'REJECTED', 'CANCELLED')}
                        className="py-2 px-3 bg-white/5 hover:bg-white/10 text-red-400 border border-white/10 rounded-xl text-xs transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  {order.status === 'PREPARED' && (
                    <button
                      onClick={() => handleUpdateOrderStatus(order.id, 'DISPATCHED', 'DISPATCHED')}
                      className="w-full py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1"
                    >
                      <Truck className="w-3.5 h-3.5" /> Dispatch Courier
                    </button>
                  )}

                  {order.status === 'DISPATCHED' && (
                    <button
                      onClick={() => handleUpdateOrderStatus(order.id, 'DELIVERED', 'DELIVERED')}
                      className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition-colors"
                    >
                      Mark as Delivered
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Local medicine inventory controls */}
        <div className="glass-panel p-6 rounded-2xl space-y-4 h-fit">
          <h2 className="text-xl font-bold text-white border-b border-white/5 pb-3">Medicine Catalog Stock</h2>
          <div className="space-y-3">
            {medCatalog.map((med, idx) => (
              <div key={idx} className="p-3 bg-white/5 border border-white/5 rounded-xl flex justify-between items-center text-xs">
                <div>
                  <h4 className="font-bold text-white text-sm">{med.name}</h4>
                  <p className="text-gray-400 mt-0.5">Price: ${med.price.toFixed(2)} • Stock: {med.stock} pcs</p>
                </div>
                <div>
                  {med.rxRequired ? (
                    <span className="text-[9px] font-bold text-red-500 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/10">
                      Rx Required
                    </span>
                  ) : (
                    <span className="text-[9px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded border border-emerald-400/10">
                      OTC
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
