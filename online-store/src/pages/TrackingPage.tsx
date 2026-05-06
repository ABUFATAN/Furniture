import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Order, TrackingStatus } from '../types';

export const TrackingPage = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [trackingHistory, setTrackingHistory] = useState<TrackingStatus[]>([]);

  useEffect(() => {
    if (orderId) {
      const orders = JSON.parse(localStorage.getItem('orders') || '[]');
      const foundOrder = orders.find((o: Order) => o.id === orderId);
      if (foundOrder) {
        setOrder(foundOrder);

        // Mock tracking history berdasarkan status order
        const history: TrackingStatus[] = [
          {
            status: 'Order Created',
            description: 'Order berhasil dibuat',
            updatedAt: new Date(foundOrder.createdAt)
          }
        ];

        if (foundOrder.paymentStatus === 'paid') {
          history.push({
            status: 'Payment Confirmed',
            description: 'Pembayaran telah dikonfirmasi',
            updatedAt: new Date(Date.now() - 30 * 60 * 1000)
          });
        }

        if (foundOrder.status === 'processing') {
          history.push({
            status: 'Processing',
            description: 'Order sedang diproses oleh toko',
            updatedAt: new Date(Date.now() - 20 * 60 * 1000)
          });
        }

        if (foundOrder.status === 'shipping') {
          history.push({
            status: 'Shipping',
            description: 'Pesanan sedang dikirim oleh kurir',
            updatedAt: new Date(Date.now() - 10 * 60 * 1000),
            location: 'Dalam perjalanan'
          });
        }

        if (foundOrder.status === 'delivered') {
          history.push({
            status: 'Delivered',
            description: 'Pesanan telah diterima',
            updatedAt: new Date(),
            location: 'Alamat penerima'
          });
        }

        setTrackingHistory(history);
      }
    }
  }, [orderId]);

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600">Order tidak ditemukan</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-green-500';
      case 'shipping':
        return 'bg-blue-500';
      case 'processing':
        return 'bg-yellow-500';
      case 'payment confirmed':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Lacak Pesanan</h1>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-xl font-semibold">ID Order: {order.id}</h2>
            <p className="text-gray-600">{order.customerName}</p>
          </div>
          <span className={`px-4 py-2 rounded-full text-white font-medium ${
            order.status === 'delivered' ? 'bg-green-500' :
            order.status === 'shipping' ? 'bg-blue-500' :
            order.status === 'processing' ? 'bg-yellow-500' :
            order.status === 'cancelled' ? 'bg-red-500' :
            'bg-gray-500'
          }`}>
            {order.status.toUpperCase()}
          </span>
        </div>

        <div className="border-t pt-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Metode Pengiriman</p>
              <p className="font-medium">{order.shippingOption.name}</p>
            </div>
            <div>
              <p className="text-gray-500">Tanggal Order</p>
              <p className="font-medium">{new Date(order.createdAt).toLocaleDateString('id-ID')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-6">Riwayat Pengiriman</h3>
        
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>

          <div className="space-y-6">
            {trackingHistory.map((track, index) => (
              <div key={index} className="relative flex items-start">
                {/* Timeline dot */}
                <div className={`absolute left-0 w-8 h-8 rounded-full ${getStatusColor(track.status)} flex items-center justify-center z-10`}>
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>

                {/* Content */}
                <div className="ml-12 flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-gray-900">{track.status}</h4>
                      <p className="text-gray-600 text-sm mt-1">{track.description}</p>
                      {track.location && (
                        <p className="text-blue-600 text-sm mt-1">📍 {track.location}</p>
                      )}
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(track.updatedAt).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <button
          onClick={() => navigate('/')}
          className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 transition"
        >
          Kembali ke Beranda
        </button>
      </div>

      {order.shippingOption.courier === 'internal' && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            📞 <strong>Pengiriman Internal:</strong> Untuk pertanyaan mengenai pengiriman dengan kurir toko, 
            silakan hubungi WhatsApp kami di 08xx-xxxx-xxxx.
          </p>
        </div>
      )}

      {order.shippingOption.courier !== 'internal' && (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800">
            🚀 <strong>Pengiriman Ojek Online:</strong> Pengiriman Anda ditangani oleh {order.shippingOption.name}. 
            Driver akan menghubungi Anda melalui WhatsApp sebelum mengambil pesanan.
          </p>
        </div>
      )}
    </div>
  );
};
