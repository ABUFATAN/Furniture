import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Order } from '../types';

export const OrderSuccessPage = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (orderId) {
      const orders = JSON.parse(localStorage.getItem('orders') || '[]');
      const foundOrder = orders.find((o: Order) => o.id === orderId);
      if (foundOrder) {
        setOrder(foundOrder);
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

  const timeRemaining = new Date(order.expiresAt).getTime() - Date.now();
  const minutesRemaining = Math.floor(timeRemaining / 60000);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Berhasil Dibuat!</h1>
          <p className="text-gray-600">ID Order: <span className="font-mono font-semibold">{order.id}</span></p>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-yellow-800">
            ⏰ Silakan selesaikan pembayaran dalam <span className="font-bold">{minutesRemaining} menit</span>. 
            Order akan otomatis dibatalkan jika belum dibayar.
          </p>
        </div>

        <div className="border-t pt-6">
          <h2 className="text-xl font-semibold mb-4">Detail Order</h2>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Nama Penerima</p>
                <p className="font-medium">{order.customerName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Nomor WhatsApp</p>
                <p className="font-medium">{order.customerPhone}</p>
              </div>
            </div>
            
            <div>
              <p className="text-sm text-gray-500">Alamat Pengiriman</p>
              <p className="font-medium">{order.customerAddress}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Metode Pengiriman</p>
              <p className="font-medium">{order.shippingOption.name}</p>
            </div>
          </div>
        </div>

        <div className="border-t mt-6 pt-6">
          <h3 className="font-semibold mb-3">Produk</h3>
          {order.items.map((item, index) => (
            <div key={index} className="flex justify-between py-2 border-b last:border-0">
              <span>{item.product.name} x {item.quantity}</span>
              <span>Rp {(item.product.price * item.quantity).toLocaleString('id-ID')}</span>
            </div>
          ))}
        </div>

        <div className="border-t mt-6 pt-6 space-y-2">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>Rp {order.subtotal.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between">
            <span>Ongkos Kirim:</span>
            <span>Rp {order.shippingCost.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between text-lg font-bold pt-2 border-t">
            <span>Total:</span>
            <span className="text-indigo-600">Rp {order.total.toLocaleString('id-ID')}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => navigate(`/tracking/${order.id}`)}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition"
          >
            Lacak Order
          </button>
          <button
            onClick={() => navigate('/products')}
            className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-300 transition"
          >
            Belanja Lagi
          </button>
        </div>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            💡 <strong>Langkah selanjutnya:</strong> Anda akan diarahkan ke halaman pembayaran. 
            Setelah pembayaran berhasil, status order akan berubah menjadi "Processing" dan kami akan segera memproses pengiriman Anda.
          </p>
        </div>
      </div>
    </div>
  );
};
