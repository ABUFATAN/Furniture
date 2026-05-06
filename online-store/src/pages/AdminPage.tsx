import { useState, useEffect } from 'react';
import { Order } from '../types';

export const AdminPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'orders' | 'products'>('orders');

  useEffect(() => {
    // Load orders dari localStorage
    const storedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    setOrders(storedOrders);

    // Check for expired orders (auto-cancel)
    const now = Date.now();
    const updatedOrders = storedOrders.map((order: Order) => {
      if (order.status === 'pending' && order.paymentStatus === 'unpaid') {
        const expiresAt = new Date(order.expiresAt).getTime();
        if (now > expiresAt) {
          // Order expired, cancel it
          return { ...order, status: 'cancelled' as const };
        }
      }
      return order;
    });

    // Save back if there are changes
    const hasChanges = updatedOrders.some((o: Order, i: number) => o.status !== storedOrders[i].status);
    if (hasChanges) {
      localStorage.setItem('orders', JSON.stringify(updatedOrders));
      setOrders(updatedOrders);
    }
  }, []);

  const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    localStorage.setItem('orders', JSON.stringify(updatedOrders));
    setOrders(updatedOrders);
  };

  const updatePaymentStatus = (orderId: string, newStatus: 'paid' | 'unpaid' | 'failed') => {
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, paymentStatus: newStatus, status: newStatus === 'paid' ? 'processing' : order.status } : order
    );
    localStorage.setItem('orders', JSON.stringify(updatedOrders));
    setOrders(updatedOrders);
  };

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(order => order.status === filter || order.paymentStatus === filter);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'shipping': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-yellow-100 text-yellow-800';
      case 'pending': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'paid': return 'bg-purple-100 text-purple-800';
      case 'unpaid': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      {/* Tabs */}
      <div className="flex space-x-4 mb-6 border-b">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-2 px-4 font-medium transition ${
            activeTab === 'orders' 
              ? 'border-b-2 border-indigo-600 text-indigo-600' 
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`pb-2 px-4 font-medium transition ${
            activeTab === 'products' 
              ? 'border-b-2 border-indigo-600 text-indigo-600' 
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Produk
        </button>
      </div>

      {activeTab === 'orders' && (
        <>
          {/* Filter */}
          <div className="mb-6 flex items-center space-x-4">
            <label className="font-medium">Filter:</label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">Semua</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipping">Shipping</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
            </select>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID Order</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pengiriman</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status Order</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pembayaran</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono">{order.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{order.customerName}</div>
                        <div className="text-sm text-gray-500">{order.customerPhone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        Rp {order.total.toLocaleString('id-ID')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {order.shippingOption.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.paymentStatus)}`}>
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex space-x-2">
                          {order.paymentStatus === 'unpaid' && (
                            <button
                              onClick={() => updatePaymentStatus(order.id, 'paid')}
                              className="text-green-600 hover:text-green-800"
                              title="Mark as Paid"
                            >
                              ✓ Bayar
                            </button>
                          )}
                          
                          {order.status === 'processing' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'shipping')}
                              className="text-blue-600 hover:text-blue-800"
                              title="Mark as Shipping"
                            >
                              📦 Kirim
                            </button>
                          )}
                          
                          {order.status === 'shipping' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'delivered')}
                              className="text-green-600 hover:text-green-800"
                              title="Mark as Delivered"
                            >
                              ✓ Sampai
                            </button>
                          )}
                          
                          {order.status === 'pending' && order.paymentStatus === 'unpaid' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'cancelled')}
                              className="text-red-600 hover:text-red-800"
                              title="Cancel Order"
                            >
                              ✕ Batal
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {filteredOrders.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                Tidak ada order yang ditemukan
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'products' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Manajemen Produk</h2>
          <p className="text-gray-600 mb-4">
            Fitur update stok produk akan terhubung dengan backend untuk update realtime.
            Setiap kali ada order yang checkout, stok akan otomatis berkurang.
          </p>
          
          <div className="border-t pt-4">
            <p className="text-sm text-blue-600">
              💡 <strong>Catatan:</strong> Untuk implementasi production, Anda perlu membuat backend API 
              untuk mengelola produk dan stok. Frontend ini akan memanggil API tersebut setiap kali ada 
              perubahan stok.
            </p>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-sm font-medium text-gray-500">Total Order</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{orders.length}</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-sm font-medium text-gray-500">Pending Payment</h3>
          <p className="text-3xl font-bold text-orange-600 mt-2">
            {orders.filter(o => o.paymentStatus === 'unpaid').length}
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-sm font-medium text-gray-500">Sedang Dikirim</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">
            {orders.filter(o => o.status === 'shipping').length}
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-sm font-medium text-gray-500">Selesai</h3>
          <p className="text-3xl font-bold text-green-600 mt-2">
            {orders.filter(o => o.status === 'delivered').length}
          </p>
        </div>
      </div>
    </div>
  );
};
