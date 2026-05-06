import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useShippingCalculator } from '../hooks/useProducts';
import { ShippingOption } from '../types';

export const CartPage = () => {
  const navigate = useNavigate();
  const { cart, removeFromCart, updateQuantity, getTotalPrice, clearCart } = useCart();
  const { calculateShipping, loading: shippingLoading } = useShippingCalculator();
  
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedShipping, setSelectedShipping] = useState<ShippingOption | null>(null);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [showShippingForm, setShowShippingForm] = useState(false);

  const handleCalculateShipping = async () => {
    if (!customerAddress || !customerName || !customerPhone) {
      alert('Mohon lengkapi data pengiriman');
      return;
    }

    try {
      const options = await calculateShipping(customerAddress, cart);
      setShippingOptions(options);
      setShowShippingForm(true);
    } catch (error) {
      console.error('Error calculating shipping:', error);
      alert('Gagal menghitung ongkos kirim. Pastikan alamat valid.');
    }
  };

  const handleCheckout = () => {
    if (!selectedShipping) {
      alert('Pilih metode pengiriman terlebih dahulu');
      return;
    }

    // Simpan data order ke localStorage (nanti diganti dengan API call)
    const orderData = {
      id: `ORD-${Date.now()}`,
      items: cart,
      customerName,
      customerPhone,
      customerAddress,
      shippingOption: selectedShipping,
      subtotal: getTotalPrice(),
      shippingCost: selectedShipping.price,
      total: getTotalPrice() + selectedShipping.price,
      status: 'pending',
      paymentStatus: 'unpaid',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString() // 1 jam
    };

    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(orderData);
    localStorage.setItem('orders', JSON.stringify(orders));

    // Clear cart dan redirect
    clearCart();
    navigate(`/order-success/${orderData.id}`);
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Keranjang Belanja</h1>
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600 mb-4">Keranjang Anda masih kosong</p>
          <button
            onClick={() => navigate('/products')}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            Belanja Sekarang
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Keranjang Belanja</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Daftar Produk */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Produk</h2>
          {cart.map((item) => (
            <div key={item.product.id} className="flex items-center justify-between border-b py-4 last:border-0">
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{item.product.name}</h3>
                <p className="text-sm text-gray-500">Rp {item.product.price.toLocaleString('id-ID')}</p>
              </div>
              
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                  className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                >
                  -
                </button>
                <span className="w-8 text-center">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                  className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                >
                  +
                </button>
                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="text-red-500 hover:text-red-700 ml-4"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
          
          <div className="mt-6 pt-6 border-t">
            <div className="flex justify-between text-lg font-semibold">
              <span>Subtotal:</span>
              <span>Rp {getTotalPrice().toLocaleString('id-ID')}</span>
            </div>
          </div>
        </div>

        {/* Form Pengiriman */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Informasi Pengiriman</h2>
          
          {!showShippingForm ? (
            <>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Masukkan nama lengkap"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nomor WhatsApp</label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="08xxxxxxxxxx"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Alamat Lengkap</label>
                  <textarea
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Masukkan alamat lengkap untuk pengiriman"
                  />
                </div>
                
                <button
                  onClick={handleCalculateShipping}
                  disabled={shippingLoading}
                  className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition disabled:bg-gray-400"
                >
                  {shippingLoading ? 'Menghitung...' : 'Hitung Ongkos Kirim'}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="mb-6">
                <h3 className="font-medium mb-3">Pilih Metode Pengiriman:</h3>
                <div className="space-y-3">
                  {shippingOptions.map((option) => (
                    <label
                      key={option.id}
                      className={`flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer transition ${
                        selectedShipping?.id === option.id
                          ? 'border-indigo-600 bg-indigo-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center">
                        <input
                          type="radio"
                          name="shipping"
                          checked={selectedShipping?.id === option.id}
                          onChange={() => setSelectedShipping(option)}
                          className="w-4 h-4 text-indigo-600"
                        />
                        <div className="ml-3">
                          <p className="font-medium text-gray-900">{option.name}</p>
                          {option.estimatedTime && (
                            <p className="text-sm text-gray-500">Estimasi: {option.estimatedTime}</p>
                          )}
                        </div>
                      </div>
                      <span className="font-semibold text-indigo-600">
                        Rp {option.price.toLocaleString('id-ID')}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              
              <div className="space-y-3 pt-4 border-t">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>Rp {getTotalPrice().toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Ongkos Kirim:</span>
                  <span>{selectedShipping ? `Rp ${selectedShipping.price.toLocaleString('id-ID')}` : '-'}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-3 border-t">
                  <span>Total:</span>
                  <span>
                    {selectedShipping 
                      ? `Rp ${(getTotalPrice() + selectedShipping.price).toLocaleString('id-ID')}`
                      : '-'
                    }
                  </span>
                </div>
              </div>
              
              <button
                onClick={handleCheckout}
                disabled={!selectedShipping}
                className="w-full mt-6 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition disabled:bg-gray-400"
              >
                Checkout & Bayar
              </button>
              
              <button
                onClick={() => setShowShippingForm(false)}
                className="w-full mt-3 text-gray-600 py-2 hover:text-gray-800 transition"
              >
                Kembali
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
