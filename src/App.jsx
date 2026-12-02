import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabaseClient';
import {
  Search, ShoppingCart, ArrowLeft, Heart, Plus, Pencil, Trash2,
  Home, LayoutGrid, User, Eye, EyeOff, LogOut, MessageCircle,
  Wrench, Disc, Lightbulb, CircleDot, Flame, Image as ImageIcon, BarChart3, ShieldCheck,
  MapPin, Truck, CreditCard, CheckCircle2, Package, Minus, ChevronRight,
  Bell, Store, TicketPercent, Star, Send, X
} from 'lucide-react';

const PRODUCT_IMAGE_FALLBACK = '/images/product-placeholder.svg';
const PRODUCT_IMAGE_BUCKET = 'product-images';
const MAX_PRODUCT_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_PRODUCT_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const SHIPPING_OPTIONS = [
  { name: 'Reguler Gratis Ongkir', price: 0, estimate: '2-4 hari · Gratis Ongkir', icon: Truck },
  { name: 'Kargo Motor', price: 35000, estimate: '3-6 hari · Untuk barang besar', icon: Package },
  { name: 'Instan Bali', price: 22000, estimate: 'Hari ini · Area Bali', icon: MapPin },
];
const PAYMENT_OPTIONS = ['Transfer Bank', 'COD'];
const createOrderReference = () => `TV2P-${Date.now().toString().slice(-8)}`;
const SAMPLE_PRODUCTS = [
  { id: 'sample-master-rem', nama_produk: 'Master Rem Radial S1 CNC', sku: '2P-CNC-001', merk: 'Matic', kategori: 'CNC Part', harga: 485000, stok: 12, deskripsi_motor: 'Vario 150 • Vario 160 • NMAX • Aerox', gambar_url: PRODUCT_IMAGE_FALLBACK, created_at: '2026-01-03', terjual: 96 },
  { id: 'sample-disc-yamaha', nama_produk: 'Piringan Cakram Floating 260 Yamaha', sku: '2P-BRK-026', merk: 'Matic', kategori: 'Pengereman', harga: 325000, stok: 8, deskripsi_motor: 'NMAX • Aerox • Lexi', gambar_url: PRODUCT_IMAGE_FALLBACK, created_at: '2026-02-01', terjual: 74 },
  { id: 'sample-footstep', nama_produk: 'Footstep Underbone Universal', sku: '2P-FST-010', merk: 'Bebek', kategori: 'CNC Part', harga: 275000, stok: 15, deskripsi_motor: 'Supra • Jupiter • Satria', gambar_url: PRODUCT_IMAGE_FALLBACK, created_at: '2026-03-01', terjual: 51 },
  { id: 'sample-shock', nama_produk: 'Shockbreaker Matic Adjustable', sku: '2P-SHK-014', merk: 'Matic', kategori: 'Kaki-Kaki', harga: 650000, stok: 5, deskripsi_motor: 'Vario 150/160 • Beat', gambar_url: PRODUCT_IMAGE_FALLBACK, created_at: '2026-02-20', terjual: 38 },
  { id: 'sample-spion', nama_produk: 'Spion CNC Universal R15', sku: '2P-SPN-008', merk: 'Sport', kategori: 'Lampu & Bodi', harga: 185000, stok: 21, deskripsi_motor: 'Universal • CBR150R • R15', gambar_url: PRODUCT_IMAGE_FALLBACK, created_at: '2026-04-04', terjual: 89 },
  { id: 'sample-exhaust', nama_produk: 'Knalpot Racing Shijiro Matic', sku: '2P-KNL-006', merk: 'Matic', kategori: 'Knalpot', harga: 875000, stok: 4, deskripsi_motor: 'Vario 150/160 • NMAX • Aerox', gambar_url: PRODUCT_IMAGE_FALLBACK, created_at: '2026-04-12', terjual: 31 },
  { id: 'sample-cvt-daytona', nama_produk: 'Paket Upgrade CVT Daytona', sku: '2P-CVT-003', merk: 'Matic', kategori: 'CNC Part', harga: 425000, stok: 11, deskripsi_motor: 'Vario 150 • Vario 160 • Beat', gambar_url: PRODUCT_IMAGE_FALLBACK, created_at: '2026-04-18', terjual: 63 },
  { id: 'sample-disc-honda', nama_produk: 'Piringan Cakram Floating 260 Honda', sku: '2P-BRK-027', merk: 'Sport', kategori: 'Pengereman', harga: 340000, stok: 9, deskripsi_motor: 'CBR150R • CB150R • Vario', gambar_url: PRODUCT_IMAGE_FALLBACK, created_at: '2026-05-02', terjual: 44 },
];
const PRODUCT_IMAGES = {
  masterRemRadialS1: '/images/master-rem-radial-s1.png',
  underboneUniversal: '/images/footstep-underbone-universal.png',
  shockbreakerMaticBebek: '/images/shockbreaker-matic-bebek.png',
  spionCncUniversal: '/images/spion-cnc-universal.png',
  floatingDisc260Yamaha: '/images/piringan-cakram-floating-260-yamaha.png',
  floatingDisc260Honda: '/images/piringan-cakram-floating-260-honda.png',
  shijiroExhaustMatic: '/images/knalpot-racing-shijiro-matic.png',
  daytonaCvtPackage: '/images/paket-upgrade-cvt-daytona.png',
  sevenRacingCvtPackage: '/images/paket-upgrade-cvt-7racing.png',
};
const CATEGORY_IMAGES = {
  'CNC Part': PRODUCT_IMAGES.masterRemRadialS1,
  'Pengereman': PRODUCT_IMAGES.floatingDisc260Yamaha,
  'Kaki-Kaki': PRODUCT_IMAGES.shockbreakerMaticBebek,
  'Lampu & Bodi': PRODUCT_IMAGES.spionCncUniversal,
  'Knalpot': PRODUCT_IMAGES.shijiroExhaustMatic,
};

const handleProductImageError = (event, fallbackImage) => {
  const image = event.currentTarget;
  if (fallbackImage && image.getAttribute('src') !== fallbackImage) {
    image.src = fallbackImage;
    return;
  }
  image.onerror = null;
  image.src = PRODUCT_IMAGE_FALLBACK;
};

const getCategoryImage = (category = '') => {
  if (CATEGORY_IMAGES[category]) return CATEGORY_IMAGES[category];

  const normalizedCategory = category.toLowerCase();
  if (normalizedCategory.includes('rem') || normalizedCategory.includes('pengereman') ||
    normalizedCategory.includes('kaliper') || normalizedCategory.includes('caliper')) {
    return PRODUCT_IMAGES.floatingDisc260Yamaha;
  }
  if (normalizedCategory.includes('kaki')) return PRODUCT_IMAGES.shockbreakerMaticBebek;
  if (
    normalizedCategory.includes('lampu') ||
    normalizedCategory.includes('bodi') ||
    normalizedCategory.includes('spion')
  ) {
    return PRODUCT_IMAGES.spionCncUniversal;
  }
  if (normalizedCategory.includes('knalpot')) return PRODUCT_IMAGES.shijiroExhaustMatic;
  if (normalizedCategory.includes('cnc')) return PRODUCT_IMAGES.masterRemRadialS1;
  return PRODUCT_IMAGE_FALLBACK;
};

const getProductImage = (product, preferSavedImage = true) => {
  const categoryImage = getCategoryImage(product.kategori);
  if (
    preferSavedImage &&
    product.gambar_url &&
    product.gambar_url !== PRODUCT_IMAGE_FALLBACK &&
    product.gambar_url !== categoryImage
  ) {
    return product.gambar_url;
  }

  const productName = product.nama_produk?.toLowerCase() || '';
  const normalizedProductName = productName.replace(/[\s-]/g, '');
  if (
    normalizedProductName.includes('cvt') &&
    (normalizedProductName.includes('daytona') ||
      (normalizedProductName.includes('vario') && normalizedProductName.includes('upgrade')))
  ) {
    return PRODUCT_IMAGES.daytonaCvtPackage;
  }
  if (
    normalizedProductName.includes('cvt') &&
    (normalizedProductName.includes('7racing') ||
      (normalizedProductName.includes('paketkirian') && normalizedProductName.includes('racing')))
  ) {
    return PRODUCT_IMAGES.sevenRacingCvtPackage;
  }
  if (
    normalizedProductName.includes('shijiro') ||
    ((normalizedProductName.includes('knalpot') || normalizedProductName.includes('kenalpot')) &&
      normalizedProductName.includes('fullsystem') &&
      normalizedProductName.includes('cnc'))
  ) {
    return PRODUCT_IMAGES.shijiroExhaustMatic;
  }
  if (
    (productName.includes('piringan') || productName.includes('cakram')) &&
    productName.includes('floating') &&
    productName.includes('260')
  ) {
    if (productName.includes('honda')) {
      return PRODUCT_IMAGES.floatingDisc260Honda;
    }
    return PRODUCT_IMAGES.floatingDisc260Yamaha;
  }
  if (normalizedProductName.includes('spion') || normalizedProductName.includes('mirror')) {
    return PRODUCT_IMAGES.spionCncUniversal;
  }
  if (normalizedProductName.includes('shockbreaker') || normalizedProductName.includes('shokbreaker')) {
    return PRODUCT_IMAGES.shockbreakerMaticBebek;
  }
  if (
    productName.includes('master rem') ||
    productName.includes('handle rem') ||
    productName.includes('tuas rem')
  ) {
    return PRODUCT_IMAGES.masterRemRadialS1;
  }
  if (
    productName.includes('kaliper') ||
    productName.includes('caliper') ||
    productName.includes('gear belakang') ||
    productName.includes('sprocket')
  ) {
    return PRODUCT_IMAGES.floatingDisc260Yamaha;
  }
  if (
    productName.includes('underbone') &&
    (productName.includes('universal') || productName.includes('bebek') || productName.includes('footstep'))
  ) {
    return PRODUCT_IMAGES.underboneUniversal;
  }
  return preferSavedImage && product.gambar_url && product.gambar_url !== PRODUCT_IMAGE_FALLBACK
    ? product.gambar_url
    : categoryImage;
};

export default function App() {
  const [screen, setScreen] = useState('splash');
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState('pembeli');

  // Form Auth
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  // Data Produk & Filter (Jenis Motor: Matic, Bebek, Sport)
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMotorType, setSelectedMotorType] = useState('Semua');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('Terkait');
  const [flashSeconds, setFlashSeconds] = useState(4 * 60 * 60 + 32 * 60 + 18);

  // Detail & Keranjang
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [selectedCartIds, setSelectedCartIds] = useState([]);
  const [isVoucherOpen, setIsVoucherOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState('');
  const [orders, setOrders] = useState([]);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [selectedShipping, setSelectedShipping] = useState(SHIPPING_OPTIONS[0].name);
  const [selectedPayment, setSelectedPayment] = useState(PAYMENT_OPTIONS[0]);
  const [deliveryForm, setDeliveryForm] = useState({
    nama: 'Kadek Bayu Wiguna',
    telepon: '',
    alamat: 'Kuta Selatan, Bali'
  });
  const [chatText, setChatText] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { from: 'seller', text: 'Halo! Selamat datang di 2Putra Racing Garage. Ada yang bisa kami bantu?', time: '09.41' },
  ]);
  const [selectedCompatibility, setSelectedCompatibility] = useState('');
  const [orderStatus, setOrderStatus] = useState('');

  // Admin Form & Modal Hapus
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const imagePreviewUrlRef = useRef('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [formData, setFormData] = useState({
    nama_produk: '',
    sku: '',
    merk: 'Matic',
    kategori: 'CNC Part',
    harga: '',
    stok: '',
    deskripsi_motor: 'NMAX 155 • Aerox 155 • Vario 150 • Beat',
    gambar_url: CATEGORY_IMAGES['CNC Part']
  });

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) {
      console.warn('Katalog Supabase tidak dapat dimuat; memakai produk contoh.', error.message);
      setProducts(SAMPLE_PRODUCTS);
    } else {
      setProducts(data?.length ? data : SAMPLE_PRODUCTS);
    }
    setLoadingProducts(false);
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => { void fetchProducts(); }, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => () => {
    if (imagePreviewUrlRef.current) URL.revokeObjectURL(imagePreviewUrlRef.current);
  }, []);

  useEffect(() => {
    if (screen !== 'splash') return undefined;
    const timeoutId = setTimeout(() => setScreen('login'), 900);
    return () => clearTimeout(timeoutId);
  }, [screen]);

  useEffect(() => {
    const timerId = setInterval(() => setFlashSeconds((seconds) => (seconds > 0 ? seconds - 1 : 4 * 60 * 60 + 32 * 60 + 18)), 1000);
    return () => clearInterval(timerId);
  }, []);

  const loginAsDemo = (role) => {
    const isAdmin = role === 'admin';
    const demoUser = {
      id: isAdmin ? 'demo-admin' : 'demo-buyer',
      email: isAdmin ? 'Toko Saya' : 'kadekbayuwiguna',
      user_metadata: { full_name: isAdmin ? 'Toko Saya' : 'Kadek Bayu Wiguna' },
    };
    setUser(demoUser);
    setUserRole(isAdmin ? 'admin' : 'pembeli');
    setScreen(isAdmin ? 'admin' : 'home');
  };

  const handleLogin = async () => {
    if (!email || !password) {
      alert('Masukkan email dan password terlebih dahulu.');
      return;
    }
    setAuthLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      alert('Login gagal: ' + error.message);
      setAuthLoading(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profileError) {
      alert('Gagal memuat profil pengguna: ' + profileError.message);
      setAuthLoading(false);
      return;
    }

    const activeRole = profile?.role || 'pembeli';
    setUser(data.user);
    setUserRole(activeRole);
    setAuthLoading(false);

    if (activeRole === 'admin') {
      setScreen('admin');
    } else {
      setScreen('home');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!email || !password || !namaLengkap) {
      alert('Lengkapi semua kolom pendaftaran.');
      return;
    }
    setAuthLoading(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      alert('Gagal daftar: ' + error.message);
      setAuthLoading(false);
      return;
    }

    if (data.user) {
      const { error: profileError } = await supabase.from('users').insert([
        { id: data.user.id, email, nama_lengkap: namaLengkap, role: 'pembeli' }
      ]);
      if (profileError) {
        alert(`Akun Auth berhasil dibuat, tetapi profil pengguna gagal disimpan: ${profileError.message}`);
        setAuthLoading(false);
        return;
      }
      alert('Akun berhasil dibuat! Silakan masuk.');
      setScreen('login');
    }
    setAuthLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setScreen('login');
  };

  // Filter berdasarkan pencarian, Jenis Motor (Matic/Bebek/Sport), & Kategori Variasi
  const filteredProducts = products.filter((item) => {
    const matchSearch =
      (item.nama_produk || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.sku || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchMotor = selectedMotorType === 'Semua' || item.merk === selectedMotorType;
    const matchCat = !selectedCategory || item.kategori === selectedCategory;
    return matchSearch && matchMotor && matchCat;
  }).sort((a, b) => {
    if (sortBy === 'Terbaru') return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    if (sortBy === 'Terlaris') return (Number(b.terjual) || 0) - (Number(a.terjual) || 0);
    if (sortBy === 'Harga') return (Number(a.harga) || 0) - (Number(b.harga) || 0);
    return 0;
  });

  const cartItems = Array.from(cart.reduce((items, product) => {
    const item = items.get(product.id);
    if (item) {
      item.quantity += 1;
    } else {
      items.set(product.id, { ...product, quantity: 1 });
    }
    return items;
  }, new Map()).values());
  const selectedCartItems = cartItems.filter((item) => selectedCartIds.includes(item.id));
  const cartSubtotal = selectedCartItems.reduce((total, item) => total + (Number(item.harga) || 0) * item.quantity, 0);
  const voucherDiscount = selectedVoucher === 'Diskon CNC 15%' ? Math.round(cartSubtotal * 0.15) : 0;
  const shippingCost = SHIPPING_OPTIONS.find((option) => option.name === selectedShipping)?.price || 0;
  const orderTotal = Math.max(0, cartSubtotal - voucherDiscount) + shippingCost;

  const addToCart = (product) => {
    const quantityInCart = cart.filter((item) => item.id === product.id).length;
    if (quantityInCart >= Number(product.stok || 0)) {
      alert('Jumlah di keranjang sudah mencapai stok yang tersedia.');
      return;
    }
    setCart((items) => [...items, product]);
    setSelectedCartIds((ids) => ids.includes(product.id) ? ids : [...ids, product.id]);
  };

  const changeCartQuantity = (product, amount) => {
    const quantityInCart = cart.filter((item) => item.id === product.id).length;
    if (amount > 0) {
      if (quantityInCart >= Number(product.stok || 0)) {
        alert('Stok produk tidak mencukupi.');
        return;
      }
      setCart((items) => [...items, product]);
      setSelectedCartIds((ids) => ids.includes(product.id) ? ids : [...ids, product.id]);
      return;
    }

    if (quantityInCart <= 1) {
      setCart((items) => items.filter((item) => item.id !== product.id));
      return;
    }
    const lastIndex = cart.map((item) => item.id).lastIndexOf(product.id);
    setCart((items) => items.filter((_, index) => index !== lastIndex));
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();
    if (selectedCartItems.length === 0) {
      alert('Pilih minimal satu produk untuk melanjutkan.');
      setScreen('home');
      return;
    }

    const order = {
      id: createOrderReference(),
      createdAt: new Date().toISOString(),
      items: selectedCartItems,
      subtotal: cartSubtotal,
      discount: voucherDiscount,
      shipping: shippingCost,
      shippingName: selectedShipping,
      payment: selectedPayment,
      total: orderTotal,
      status: selectedPayment === 'COD' ? 'Dikemas' : 'Belum Bayar',
      recipient: { ...deliveryForm },
    };
    if (user?.id && !String(user.id).startsWith('demo-')) {
      const { error } = await supabase.from('orders').insert([{
        order_ref: order.id,
        user_id: user.id,
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discount,
        shipping_cost: order.shipping,
        shipping_name: order.shippingName,
        payment_method: order.payment,
        total: order.total,
        status: order.status,
        recipient: order.recipient,
      }]);
      if (error) {
        alert(`Pesanan belum tersimpan ke server: ${error.message}`);
        return;
      }
    }
    setOrders((items) => [order, ...items]);
    setCurrentOrder(order);
    const purchasedIds = new Set(selectedCartItems.map((item) => item.id));
    setCart((items) => items.filter((item) => !purchasedIds.has(item.id)));
    setSelectedCartIds((ids) => ids.filter((id) => !purchasedIds.has(id)));
    setSelectedVoucher('');
    setScreen('success');
  };

  const sendChatMessage = (event) => {
    event.preventDefault();
    const message = chatText.trim();
    if (!message) return;
    const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setChatMessages((items) => [...items, { from: 'buyer', text: message, time }]);
    setChatText('');
    window.setTimeout(() => {
      setChatMessages((items) => [...items, {
        from: 'seller',
        text: 'Siap kak, stok ready ya! Bisa langsung checkout. Kalau perlu cek kecocokan motor, kirim tipe motornya.',
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      }]);
    }, 700);
  };

  const clearSelectedImage = () => {
    if (imagePreviewUrlRef.current) URL.revokeObjectURL(imagePreviewUrlRef.current);
    imagePreviewUrlRef.current = '';
    setImagePreviewUrl('');
    setSelectedImageFile(null);
  };

  const openAddForm = () => {
    setEditingProduct(null);
    clearSelectedImage();
    setFormData({
      nama_produk: '',
      sku: '',
      merk: 'Matic',
      kategori: 'CNC Part',
      harga: '',
      stok: '',
      deskripsi_motor: 'NMAX 155 • Aerox 155 • Vario 150 • Beat',
      gambar_url: CATEGORY_IMAGES['CNC Part']
    });
    setScreen('form');
  };

  const openEditForm = (item) => {
    setEditingProduct(item);
    clearSelectedImage();
    setFormData({
      nama_produk: item.nama_produk,
      sku: item.sku,
      merk: item.merk,
      kategori: item.kategori,
      harga: item.harga,
      stok: item.stok,
      deskripsi_motor: item.deskripsi_motor || '',
      gambar_url: getProductImage(item)
    });
    setScreen('form');
  };

  const handleCategoryChange = (newCategory) => {
    setFormData((prev) => ({
      ...prev,
      kategori: newCategory,
      gambar_url: CATEGORY_IMAGES[newCategory] || prev.gambar_url
    }));
  };

  const handleProductImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_PRODUCT_IMAGE_TYPES.includes(file.type)) {
      alert('Format foto harus JPG, PNG, atau WebP.');
      event.target.value = '';
      return;
    }
    if (file.size > MAX_PRODUCT_IMAGE_SIZE) {
      alert('Ukuran foto maksimal 5 MB.');
      event.target.value = '';
      return;
    }

    if (imagePreviewUrlRef.current) URL.revokeObjectURL(imagePreviewUrlRef.current);
    const previewUrl = URL.createObjectURL(file);
    imagePreviewUrlRef.current = previewUrl;
    setImagePreviewUrl(previewUrl);
    setSelectedImageFile(file);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);

    let gambarUrl = formData.gambar_url || CATEGORY_IMAGES[formData.kategori];
    let uploadedImagePath = '';
    if (selectedImageFile) {
      const extension = selectedImageFile.type === 'image/jpeg' ? 'jpg' : selectedImageFile.type.split('/')[1];
      const imagePath = `${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from(PRODUCT_IMAGE_BUCKET)
        .upload(imagePath, selectedImageFile, {
          contentType: selectedImageFile.type,
          upsert: false
        });

      if (uploadError) {
        alert(`Gagal mengunggah foto: ${uploadError.message}. Pastikan bucket "${PRODUCT_IMAGE_BUCKET}" sudah tersedia dan izin unggah telah diatur.`);
        setSavingProduct(false);
        return;
      }

      uploadedImagePath = imagePath;
      gambarUrl = supabase.storage.from(PRODUCT_IMAGE_BUCKET).getPublicUrl(imagePath).data.publicUrl;
    }

    const removeUploadedImage = async () => {
      if (!uploadedImagePath) return '';
      const { error } = await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([uploadedImagePath]);
      return error ? ` Foto gagal dibersihkan dari penyimpanan: ${error.message}` : '';
    };

    const payload = {
      nama_produk: formData.nama_produk,
      sku: formData.sku,
      merk: formData.merk,
      kategori: formData.kategori,
      harga: Number(formData.harga),
      stok: Number(formData.stok),
      deskripsi_motor: formData.deskripsi_motor,
      gambar_url: gambarUrl
    };

    if (editingProduct) {
      const { error } = await supabase.from('products').update(payload).eq('id', editingProduct.id);
      if (error) {
        const cleanupMessage = await removeUploadedImage();
        alert(`Gagal update: ${error.message}.${cleanupMessage}`);
        setSavingProduct(false);
        return;
      }
    } else {
      const { error } = await supabase.from('products').insert([payload]);
      if (error) {
        const cleanupMessage = await removeUploadedImage();
        alert(`Gagal menambah produk: ${error.message}.${cleanupMessage}`);
        setSavingProduct(false);
        return;
      }
    }

    await fetchProducts();
    clearSelectedImage();
    setSavingProduct(false);
    setScreen('admin');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const { error } = await supabase.from('products').delete().eq('id', deleteTarget.id);
    if (error) {
      alert('Gagal menghapus: ' + error.message);
    } else {
      await fetchProducts();
    }
    setDeleteTarget(null);
  };

  const formatRupiah = (angka) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(angka || 0);

  const totalStok = products.reduce((sum, p) => sum + (Number(p.stok) || 0), 0);
  const visibleOrders = orderStatus ? orders.filter((order) => order.status === orderStatus) : orders;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex justify-center font-sans text-slate-900">
      <div className="w-full max-w-6xl min-h-screen bg-[#F8FAFC] overflow-hidden flex flex-col relative md:border-x md:border-slate-200 md:shadow-sm">

        {screen === 'splash' && (
          <div className="flex-1 flex flex-col items-center justify-center bg-white">
            <div className="w-16 h-16 rounded-2xl bg-[#1E293B] flex items-center justify-center text-[#FF5722] font-black text-2xl shadow-lg">
              2P
            </div>
            <h1 className="text-sm font-extrabold text-[#FF5722] mt-3">TokoVariasi2Putra</h1>
            <p className="text-[9px] tracking-[0.2em] uppercase text-slate-400 mt-1">CNC & Aftermarket Parts</p>
            <div className="w-6 h-1 rounded-full bg-[#FF5722] mt-8 animate-pulse" />
          </div>
        )}

        {/* ==================== LAYAR 01: MASUK (LOGIN) ==================== */}
        {screen === 'login' && (
          <div className="flex-1 flex flex-col justify-between p-6 md:p-12 bg-white md:max-w-2xl md:w-full md:mx-auto md:my-10 md:rounded-3xl md:border md:border-slate-100 md:shadow-sm">
            <div className="mt-4">
              {/* Logo TokoVariasi2Putra */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-xl bg-[#1E293B] flex items-center justify-center text-[#FF5722] font-black text-lg shadow-sm">
                  2P
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-lg tracking-tight text-[#1E293B]">TokoVariasi</span>
                    <span className="text-[10px] font-bold bg-orange-100 text-[#FF5722] px-1.5 py-0.5 rounded">2PUTRA</span>
                  </div>
                  <p className="text-[9px] tracking-widest text-slate-400 font-semibold uppercase">CNC & Aftermarket Parts</p>
                </div>
              </div>

              <span className="inline-block text-[10px] font-bold tracking-wider uppercase bg-orange-50 text-[#FF5722] px-2.5 py-1 rounded-md mb-3">
                Matic • Bebek • Sport
              </span>
              <h1 className="text-[26px] leading-[1.15] font-extrabold text-[#1E293B] mb-2">
                Tampilan beda,<br />performa juara.
              </h1>
              <p className="text-xs text-slate-500 leading-relaxed mb-6">
                Pusat variasi motor CNC billet & aftermarket pilihan untuk harian maupun kontes.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
                  <input
                    type="email"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#FF5722]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#FF5722]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3.5 top-3.5 text-slate-400"
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="pt-2 space-y-2.5">
                  <button
                    disabled={authLoading}
                    onClick={handleLogin}
                    className="w-full py-3.5 rounded-xl bg-[#FF5722] hover:bg-[#e64a19] text-white font-bold text-sm shadow-md shadow-orange-500/20 transition cursor-pointer"
                  >
                    {authLoading ? 'Memproses...' : 'Masuk sebagai Pembeli'}
                  </button>
                  <button
                    disabled={authLoading}
                    onClick={handleLogin}
                    className="w-full py-3.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-[#1E293B] font-bold text-sm transition cursor-pointer"
                  >
                    Masuk sebagai Admin Toko
                  </button>
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button type="button" onClick={() => loginAsDemo('pembeli')} className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100">
                      Demo Pembeli · kadekbayuwiguna
                    </button>
                    <button type="button" onClick={() => loginAsDemo('admin')} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100">
                      Demo Admin · Toko Saya
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center mt-6 space-y-3">
              <p className="text-xs text-slate-500">
                Belum punya akun?{' '}
                <button onClick={() => setScreen('register')} className="font-bold text-[#FF5722] cursor-pointer">
                  Daftar Akun Baru
                </button>
              </p>
              <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                <ShieldCheck size={12} /> TokoVariasi2Putra Official App
              </p>
            </div>
          </div>
        )}

        {/* ==================== LAYAR REGISTER ==================== */}
        {screen === 'register' && (
          <div className="flex-1 flex flex-col justify-between p-6 bg-white">
            <div>
              <button onClick={() => setScreen('login')} className="p-2 -ml-2 text-slate-600 mb-4 cursor-pointer">
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-2xl font-extrabold text-[#1E293B] mb-1">Daftar Akun Baru</h1>
              <p className="text-xs text-slate-500 mb-6">Bergabung bersama TokoVariasi2Putra untuk belanja part CNC & aftermarket.</p>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Bayu Pratama"
                    value={namaLengkap}
                    onChange={(e) => setNamaLengkap(e.target.value)}
                    className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#FF5722]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
                  <input
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#FF5722]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                  <input
                    type="password"
                    required
                    placeholder="Minimal 6 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#FF5722]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3.5 mt-2 rounded-xl bg-[#FF5722] text-white font-bold text-sm shadow-md shadow-orange-500/20 cursor-pointer"
                >
                  {authLoading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
                </button>
              </form>
            </div>
            <p className="text-center text-xs text-slate-500">
              Sudah punya akun?{' '}
              <button onClick={() => setScreen('login')} className="font-bold text-[#FF5722] cursor-pointer">
                Masuk
              </button>
            </p>
          </div>
        )}

        {/* ==================== LAYAR 02: BERANDA KATALOG VARIASI ==================== */}
        {screen === 'home' && (
          <div className="flex-1 flex flex-col bg-[#F8FAFC]">
            <div className="p-4 md:p-8 pb-24 md:pb-10 overflow-y-auto space-y-5 md:space-y-7">
              {/* Header */}
              <div className="sticky top-0 z-20 -mx-4 -mt-4 md:-mx-8 md:-mt-8 px-4 md:px-8 py-3 bg-[#F8FAFC]/95 backdrop-blur border-b border-slate-100 flex items-center justify-between gap-4">
                <div>
                  <p className="hidden md:block text-[11px] text-slate-400 font-medium">2PUTRA RACING GARAGE</p>
                  <h2 className="text-base md:text-lg font-extrabold text-[#1E293B]">TokoVariasi2Putra</h2>
                </div>
                <nav className="hidden md:flex items-center gap-1">
                  {[
                    { label: 'Beranda', icon: Home, action: () => setScreen('home') },
                    { label: 'Kategori', icon: LayoutGrid, action: () => setScreen('search') },
                    { label: 'Mall CNC', icon: Store, action: () => { setSelectedCategory('CNC Part'); setScreen('home'); } },
                    { label: 'Notifikasi', icon: Bell, action: () => setScreen('orders') },
                    { label: 'Saya', icon: User, action: () => setScreen('profile') },
                  ].map(({ label, icon: Icon, action }) => (
                    <button key={label} onClick={action} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold ${label === 'Beranda' ? 'text-[#FF5722] bg-orange-50' : 'text-slate-600 hover:bg-white'}`}>
                      <Icon size={15} />{label}
                    </button>
                  ))}
                </nav>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setScreen('chat')}
                    aria-label="Chat penjual"
                    className="relative p-2 bg-white rounded-xl border border-slate-200 text-slate-700 cursor-pointer"
                  >
                    <MessageCircle size={18} />
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                  </button>
                  <button
                    onClick={() => setScreen('cart')}
                    aria-label="Buka keranjang"
                    className="relative p-2 bg-white rounded-xl border border-slate-200 text-slate-700 cursor-pointer"
                  >
                    <ShoppingCart size={18} />
                    {cart.length > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF5722] text-white text-[10px] font-bold flex items-center justify-center">
                        {cart.length}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari part CNC, kaliper, knalpot..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF5722]"
                />
              </div>

              {/* Filter Jenis Motor: Matic, Bebek, Sport */}
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {['Semua', 'Matic', 'Bebek', 'Sport'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedMotorType(type)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                      selectedMotorType === type
                        ? 'bg-[#FF5722] text-white shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200'
                    }`}
                  >
                    {type === 'Semua' ? 'Semua Motor' : `Motor ${type}`}
                  </button>
                ))}
              </div>

              {/* Banner Promo CNC & Aftermarket */}
              <div className="bg-[#1E293B] rounded-2xl p-4 text-white flex items-center justify-between relative overflow-hidden">
                <div className="z-10">
                  <span className="inline-block text-[9px] font-bold uppercase tracking-wider bg-[#FF5722] px-2 py-0.5 rounded mb-1.5">
                    Promo Modifikasi
                  </span>
                  <h3 className="text-base font-extrabold leading-snug">
                    Part CNC Billet.<br />Diskon s/d 25%.
                  </h3>
                  <p className="text-[10px] text-slate-300 mt-1">Kode: 2PUTRACNC →</p>
                </div>
                <div className="text-4xl font-black text-[#FF5722]/90 pr-1">2P</div>
              </div>

              <section className="rounded-2xl bg-white border border-orange-100 p-4 md:px-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Flame size={18} className="text-[#FF5722]" />
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1E293B]">Flash Sale CNC</h3>
                    <p className="text-[10px] text-slate-500">Promo terbatas hari ini</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-black text-white">
                  {[Math.floor(flashSeconds / 3600), Math.floor((flashSeconds % 3600) / 60), flashSeconds % 60].map((unit, index) => (
                    <React.Fragment key={index}>
                      {index > 0 && <span className="text-[#FF5722]">:</span>}
                      <span className="rounded-md bg-[#1E293B] px-2 py-1">{String(unit).padStart(2, '0')}</span>
                    </React.Fragment>
                  ))}
                </div>
              </section>

              {/* 5 Kategori Variasi */}
              <div className="grid grid-cols-5 gap-1.5 text-center">
                {[
                  { name: 'CNC Part', icon: Wrench },
                  { name: 'Pengereman', icon: Disc },
                  { name: 'Kaki-Kaki', icon: CircleDot },
                  { name: 'Lampu & Bodi', icon: Lightbulb },
                  { name: 'Knalpot', icon: Flame },
                ].map((cat) => {
                  const IconComp = cat.icon;
                  const active = selectedCategory === cat.name;
                  return (
                    <button
                      key={cat.name}
                      onClick={() => setSelectedCategory(active ? '' : cat.name)}
                      className="flex flex-col items-center gap-1.5 cursor-pointer"
                    >
                      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition ${
                        active ? 'bg-[#FF5722] text-white border-[#FF5722]' : 'bg-white text-slate-700 border-slate-200'
                      }`}>
                        <IconComp size={18} />
                      </div>
                      <span className="text-[9px] font-semibold text-slate-600 leading-tight">{cat.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Grid Katalog Produk */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1E293B]">Katalog Variasi</h3>
                    <p className="text-[10px] text-slate-400">{filteredProducts.length} pilihan part motor</p>
                  </div>
                  <label className="flex items-center gap-1 text-[11px] text-slate-500">
                    <span className="hidden sm:inline">Urutkan</span>
                    <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-slate-700 outline-none">
                      {['Terkait', 'Terbaru', 'Terlaris', 'Harga'].map((option) => <option key={option}>{option}</option>)}
                    </select>
                  </label>
                </div>

                {loadingProducts ? (
                  <p className="text-xs text-slate-400 text-center py-6">Memuat katalog...</p>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
                    {filteredProducts.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => { setSelectedProduct(item); setScreen('detail'); }}
                        className="bg-white rounded-2xl p-3 border border-slate-100 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          <div className="w-full h-24 rounded-xl bg-slate-100 mb-2.5 overflow-hidden relative">
                            <span className="absolute top-1.5 left-1.5 bg-[#1E293B]/85 text-white text-[8px] font-bold px-1.5 py-0.5 rounded">
                              {item.merk}
                            </span>
                            <img
                              src={getProductImage(item)}
                              alt={item.nama_produk}
                              className="w-full h-full object-cover"
                              onError={(event) => handleProductImageError(event, getProductImage(item, false))}
                            />
                          </div>
                          <h4 className="text-xs font-bold text-[#1E293B] line-clamp-1">{item.nama_produk}</h4>
                          <p className="text-[10px] text-slate-400 mt-0.5">{item.kategori} • Stok {item.stok}</p>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs font-extrabold text-[#1E293B]">{formatRupiah(item.harga)}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(item);
                            }}
                            className="w-7 h-7 rounded-lg bg-[#FF5722] text-white flex items-center justify-center shadow-sm cursor-pointer"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 px-3 py-2 flex justify-around items-center text-[10px] font-semibold">
              {[
                { label: 'Beranda', icon: Home, action: () => setScreen('home'), active: true },
                { label: 'Kategori', icon: LayoutGrid, action: () => setScreen('search') },
                { label: 'Mall CNC', icon: Store, action: () => { setSelectedCategory('CNC Part'); setScreen('home'); } },
                { label: 'Notifikasi', icon: Bell, action: () => setScreen('orders') },
                { label: 'Saya', icon: User, action: () => setScreen('profile') },
              ].map(({ label, icon: Icon, action, active }) => (
                <button key={label} onClick={action} className={`flex flex-col items-center gap-1 min-w-12 ${active ? 'text-[#FF5722]' : 'text-slate-400'}`}>
                  <Icon size={18} />{label}
                </button>
              ))}
            </div>
          </div>
        )}

        {screen === 'search' && (
          <div className="flex-1 flex flex-col bg-[#F8FAFC]">
            <div className="p-5 pb-3 bg-white border-b border-slate-100">
              <div className="flex items-center gap-3 mb-4">
                <button onClick={() => setScreen('home')} className="p-1.5 rounded-lg text-slate-600 cursor-pointer" aria-label="Kembali">
                  <ArrowLeft size={20} />
                </button>
                <h1 className="text-base font-extrabold text-[#1E293B]">Cari Produk</h1>
              </div>
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  autoFocus
                  type="search"
                  placeholder="Nama produk atau SKU..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#FF5722]"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar mt-3">
                {['', 'CNC Part', 'Pengereman', 'Kaki-Kaki', 'Lampu & Bodi', 'Knalpot'].map((category) => (
                  <button
                    key={category || 'semua'}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                      selectedCategory === category
                        ? 'bg-[#FF5722] text-white'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {category || 'Semua'}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-3 mt-3">
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {['Semua', 'Matic', 'Bebek', 'Sport'].map((type) => (
                    <button key={type} onClick={() => setSelectedMotorType(type)} className={`px-3 py-1.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${selectedMotorType === type ? 'bg-[#1E293B] text-white' : 'bg-slate-50 text-slate-600 border border-slate-200'}`}>
                      {type}
                    </button>
                  ))}
                </div>
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Urutkan produk" className="shrink-0 rounded-lg bg-white border border-slate-200 px-2 py-2 text-[10px] font-semibold">
                  {['Terkait', 'Terbaru', 'Terlaris', 'Harga'].map((option) => <option key={option}>{option}</option>)}
                </select>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 md:p-8">
              <p className="text-xs text-slate-500 mb-3">{filteredProducts.length} produk ditemukan</p>
              {filteredProducts.length === 0 ? (
                <div className="text-center py-16 text-sm text-slate-400">Produk tidak ditemukan.</div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
                  {filteredProducts.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => { setSelectedProduct(item); setScreen('detail'); }}
                      className="bg-white rounded-2xl p-3 border border-slate-100 shadow-sm cursor-pointer"
                    >
                      <img
                        src={getProductImage(item)}
                        alt={item.nama_produk}
                        className="w-full h-28 rounded-xl object-cover bg-slate-100 mb-2"
                        onError={(event) => handleProductImageError(event, getProductImage(item, false))}
                      />
                      <h2 className="text-xs font-bold text-[#1E293B] line-clamp-2 min-h-8">{item.nama_produk}</h2>
                      <p className="text-[10px] text-slate-400 mt-1">Stok {item.stok}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs font-extrabold">{formatRupiah(item.harga)}</span>
                        <button
                          onClick={(event) => { event.stopPropagation(); addToCart(item); }}
                          className="w-7 h-7 rounded-lg bg-[#FF5722] text-white flex items-center justify-center"
                          aria-label={`Tambah ${item.nama_produk} ke keranjang`}
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {screen === 'cart' && (
          <div className="flex-1 flex flex-col bg-[#F8FAFC]">
            <div className="flex items-center gap-3 p-5 bg-white border-b border-slate-100">
              <button onClick={() => setScreen('home')} className="p-1.5 rounded-lg text-slate-600 cursor-pointer" aria-label="Kembali">
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-base font-extrabold text-[#1E293B]">Keranjang Belanja</h1>
              <span className="text-xs text-slate-400">({cart.length} item)</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-28 md:pb-8">
              {cartItems.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center mt-8 border border-slate-100">
                  <ShoppingCart size={34} className="mx-auto text-slate-300 mb-3" />
                  <h2 className="font-bold text-[#1E293B]">Keranjang masih kosong</h2>
                  <p className="text-xs text-slate-500 mt-1 mb-5">Yuk, pilih part motor yang kamu butuhkan.</p>
                  <button onClick={() => setScreen('home')} className="px-5 py-2.5 rounded-xl bg-[#FF5722] text-white text-xs font-bold">
                    Mulai Belanja
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-[1.5fr_1fr] gap-5 md:gap-8">
                <div className="space-y-3">
                  <label className="flex items-center gap-2 bg-white p-3 rounded-xl border border-slate-100 text-xs font-semibold">
                    <input type="checkbox" checked={selectedCartItems.length === cartItems.length} onChange={(event) => setSelectedCartIds(event.target.checked ? cartItems.map((item) => item.id) : [])} className="accent-[#FF5722]" />
                    Pilih semua ({cartItems.length} produk)
                  </label>
                  {cartItems.map((item) => (
                    <div key={item.id} className="bg-white rounded-2xl border border-slate-100 p-3 flex gap-3">
                      <input type="checkbox" checked={selectedCartIds.includes(item.id)} onChange={(event) => setSelectedCartIds((ids) => event.target.checked ? [...ids, item.id] : ids.filter((id) => id !== item.id))} className="accent-[#FF5722]" aria-label={`Pilih ${item.nama_produk}`} />
                      <img
                        src={getProductImage(item)}
                        alt={item.nama_produk}
                        className="w-20 h-20 rounded-xl object-cover bg-slate-100"
                        onError={(event) => handleProductImageError(event, getProductImage(item, false))}
                      />
                      <div className="flex-1 min-w-0">
                        <h2 className="text-xs font-bold text-[#1E293B] line-clamp-2">{item.nama_produk}</h2>
                        <p className="text-xs font-extrabold text-[#FF5722] mt-1">{formatRupiah(item.harga)}</p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => changeCartQuantity(item, -1)}
                              className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600"
                              aria-label="Kurangi jumlah"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                            <button
                              onClick={() => changeCartQuantity(item, 1)}
                              className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600"
                              aria-label="Tambah jumlah"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                          <button
                            onClick={() => { setCart((items) => items.filter((product) => product.id !== item.id)); setSelectedCartIds((ids) => ids.filter((id) => id !== item.id)); }}
                            className="text-[10px] text-red-500 font-semibold"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="bg-white rounded-2xl border border-slate-100 p-4 mt-4">
                    <button type="button" onClick={() => setIsVoucherOpen(true)} className="w-full flex items-center justify-between pb-3 mb-3 border-b border-slate-100 text-xs font-semibold text-slate-700">
                      <span className="flex items-center gap-2"><TicketPercent size={16} className="text-[#FF5722]" />{selectedVoucher || 'Pakai voucher'}</span><ChevronRight size={16} className="text-slate-400" />
                    </button>
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Subtotal pilihan</span><span>{formatRupiah(cartSubtotal)}</span>
                    </div>
                    {voucherDiscount > 0 && <div className="flex justify-between text-xs text-emerald-600 mt-2"><span>Diskon voucher</span><span>-{formatRupiah(voucherDiscount)}</span></div>}
                    <div className="flex justify-between text-xs text-slate-500 mt-2">
                      <span>Ongkir dihitung saat checkout</span><span>-</span>
                    </div>
                    <div className="flex justify-between font-extrabold text-sm text-[#1E293B] mt-4 pt-3 border-t border-slate-100">
                      <span>Total sementara</span><span>{formatRupiah(cartSubtotal - voucherDiscount)}</span>
                    </div>
                  </div>
                </div>
                <aside className="hidden md:block bg-white rounded-2xl border border-slate-100 p-5 h-fit sticky top-6">
                  <h3 className="text-base font-extrabold mb-4">Ringkasan Belanja</h3>
                  <div className="flex justify-between text-sm text-slate-500"><span>Total produk</span><span>{formatRupiah(cartSubtotal)}</span></div>
                  {voucherDiscount > 0 && <div className="flex justify-between text-sm text-emerald-600 mt-3"><span>Diskon voucher</span><span>-{formatRupiah(voucherDiscount)}</span></div>}
                  <div className="flex justify-between text-base font-extrabold mt-4 pt-4 border-t"><span>Total sementara</span><span>{formatRupiah(cartSubtotal - voucherDiscount)}</span></div>
                  <button disabled={!selectedCartItems.length} onClick={() => setScreen('checkout')} className="w-full mt-5 py-3 rounded-xl bg-[#FF5722] text-white font-bold disabled:opacity-50">Checkout ({selectedCartItems.length})</button>
                </aside>
                </div>
              )}
            </div>
            {cartItems.length > 0 && (
              <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 p-4 bg-white border-t border-slate-100 flex items-center gap-3">
                <div className="flex-1"><p className="text-[10px] text-slate-500">Total</p><p className="text-sm font-extrabold text-[#FF5722]">{formatRupiah(cartSubtotal - voucherDiscount)}</p></div>
                <button disabled={!selectedCartItems.length} onClick={() => setScreen('checkout')} className="px-6 py-3 rounded-xl bg-[#FF5722] text-white font-bold text-sm disabled:opacity-50">
                  Checkout ({selectedCartItems.length})
                </button>
              </div>
            )}
          </div>
        )}

        {screen === 'checkout' && (
          <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col bg-[#F8FAFC]">
            <div className="flex items-center gap-3 p-5 bg-white border-b border-slate-100">
              <button type="button" onClick={() => setScreen('cart')} className="p-1.5 rounded-lg text-slate-600 cursor-pointer" aria-label="Kembali ke keranjang">
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-base font-extrabold text-[#1E293B]">Checkout</h1>
            </div>
            <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-28 md:pb-8">
              <div className="grid md:grid-cols-[1.4fr_1fr] gap-5 md:gap-8 items-start">
              <div className="space-y-4">
              <section className="bg-white rounded-2xl border border-slate-100 p-4">
                <h2 className="text-sm font-extrabold flex items-center gap-2 mb-3"><MapPin size={16} className="text-[#FF5722]" /> Alamat Pengiriman</h2>
                <div className="space-y-2.5">
                  <input
                    required
                    placeholder="Nama penerima"
                    value={deliveryForm.nama}
                    onChange={(event) => setDeliveryForm({ ...deliveryForm, nama: event.target.value })}
                    className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Nomor telepon"
                    value={deliveryForm.telepon}
                    onChange={(event) => setDeliveryForm({ ...deliveryForm, telepon: event.target.value })}
                    className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Alamat lengkap, kecamatan, kota, kode pos"
                    value={deliveryForm.alamat}
                    onChange={(event) => setDeliveryForm({ ...deliveryForm, alamat: event.target.value })}
                    className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg resize-none"
                  />
                </div>
              </section>

              <section className="bg-white rounded-2xl border border-slate-100 p-4">
                <h2 className="text-sm font-extrabold flex items-center gap-2 mb-3"><Truck size={16} className="text-[#FF5722]" /> Pilih Pengiriman</h2>
                <div className="space-y-2">
                  {SHIPPING_OPTIONS.map((option) => (
                    <label key={option.name} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer ${selectedShipping === option.name ? 'border-[#FF5722] bg-orange-50' : 'border-slate-200'}`}>
                      <input type="radio" name="shipping" checked={selectedShipping === option.name} onChange={() => setSelectedShipping(option.name)} />
                      <span className="flex-1 text-xs font-semibold">{option.name}<span className={`block text-[10px] font-normal ${option.price === 0 ? 'text-emerald-600' : 'text-slate-400'}`}>{option.estimate}</span></span>
                      <span className="text-xs font-bold">{formatRupiah(option.price)}</span>
                    </label>
                  ))}
                </div>
              </section>

              <section className="bg-white rounded-2xl border border-slate-100 p-4">
                <h2 className="text-sm font-extrabold flex items-center gap-2 mb-3"><CreditCard size={16} className="text-[#FF5722]" /> Metode Pembayaran</h2>
                <div className="space-y-2">
                  {PAYMENT_OPTIONS.map((method) => (
                    <label key={method} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer ${selectedPayment === method ? 'border-[#FF5722] bg-orange-50' : 'border-slate-200'}`}>
                      <input type="radio" name="payment" checked={selectedPayment === method} onChange={() => setSelectedPayment(method)} />
                      <span className="text-xs font-semibold">{method}</span>
                    </label>
                  ))}
                </div>
              </section>
              </div>

              <section className="bg-white rounded-2xl border border-slate-100 p-4 md:sticky md:top-5">
                <h2 className="text-sm font-extrabold mb-3">Ringkasan Pesanan</h2>
                <div className="flex justify-between text-xs text-slate-500"><span>Subtotal ({selectedCartItems.length} produk)</span><span>{formatRupiah(cartSubtotal)}</span></div>
                {voucherDiscount > 0 && <div className="flex justify-between text-xs text-emerald-600 mt-2"><span>Diskon voucher</span><span>-{formatRupiah(voucherDiscount)}</span></div>}
                <div className="flex justify-between text-xs text-slate-500 mt-2"><span>Ongkos kirim</span><span>{formatRupiah(shippingCost)}</span></div>
                <div className="flex justify-between text-sm font-extrabold mt-3 pt-3 border-t border-slate-100"><span>Total pembayaran</span><span className="text-[#FF5722]">{formatRupiah(orderTotal)}</span></div>
                <button type="submit" disabled={selectedCartItems.length === 0} className="hidden md:block w-full mt-5 py-3.5 rounded-xl bg-[#FF5722] text-white font-bold text-sm disabled:opacity-50">Buat Pesanan</button>
              </section>
              </div>
            </div>
            <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 p-4 bg-white border-t border-slate-100">
              <button type="submit" disabled={selectedCartItems.length === 0} className="w-full py-3.5 rounded-xl bg-[#FF5722] text-white font-bold text-sm disabled:opacity-50">
                Buat Pesanan
              </button>
            </div>
          </form>
        )}

        {screen === 'success' && currentOrder && (
          <div className="flex-1 flex flex-col bg-white p-6">
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mb-5">
                <CheckCircle2 size={42} className="text-emerald-500" />
              </div>
              <h1 className="text-xl font-extrabold text-[#1E293B]">Pesanan berhasil dibuat!</h1>
              <p className="text-xs text-slate-500 mt-2">Terima kasih sudah berbelanja di TokoVariasi2Putra.</p>
              <div className="w-full bg-slate-50 rounded-2xl p-4 mt-6 text-left">
                <div className="flex justify-between text-xs"><span className="text-slate-500">Nomor pesanan</span><strong>{currentOrder.id}</strong></div>
                <div className="flex justify-between text-xs mt-3"><span className="text-slate-500">Status</span><strong className="text-[#FF5722]">{currentOrder.status}</strong></div>
                <div className="flex justify-between text-xs mt-3"><span className="text-slate-500">Total</span><strong>{formatRupiah(currentOrder.total)}</strong></div>
                <div className="grid grid-cols-4 gap-1 mt-5">
                  {['Belum Bayar', 'Dikemas', 'Dikirim', 'Selesai'].map((status, index) => {
                    const activeIndex = ['Belum Bayar', 'Dikemas', 'Dikirim', 'Selesai'].indexOf(currentOrder.status);
                    return <div key={status} className={`text-center ${index <= activeIndex ? 'text-emerald-600' : 'text-slate-300'}`}><CheckCircle2 size={16} className="mx-auto mb-1" /><span className="text-[8px]">{status}</span></div>;
                  })}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <button onClick={() => setScreen('orders')} className="w-full py-3.5 rounded-xl bg-[#FF5722] text-white font-bold text-sm">Lihat Pesanan Saya</button>
              <button onClick={() => setScreen('home')} className="w-full py-3 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm">Kembali Belanja</button>
            </div>
          </div>
        )}

        {screen === 'orders' && (
          <div className="flex-1 flex flex-col bg-[#F8FAFC]">
            <div className="flex items-center gap-3 p-5 bg-white border-b border-slate-100">
              <button onClick={() => setScreen('home')} className="p-1.5 rounded-lg text-slate-600 cursor-pointer" aria-label="Kembali">
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-base font-extrabold text-[#1E293B]">Pesanan Saya</h1>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <div className="flex gap-2 overflow-x-auto no-scrollbar mb-4">
                {['', 'Belum Bayar', 'Dikemas', 'Dikirim', 'Selesai'].map((status) => (
                  <button key={status || 'semua'} onClick={() => setOrderStatus(status)} className={`shrink-0 rounded-full px-3 py-1.5 text-[10px] font-semibold ${orderStatus === status ? 'bg-[#FF5722] text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{status || 'Semua'}</button>
                ))}
              </div>
              {visibleOrders.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center mt-8 border border-slate-100">
                  <Package size={34} className="mx-auto text-slate-300 mb-3" />
                  <h2 className="font-bold text-[#1E293B]">Belum ada pesanan</h2>
                  <p className="text-xs text-slate-500 mt-1 mb-5">Pesanan yang dibuat akan muncul di sini.</p>
                  <button onClick={() => setScreen('home')} className="px-5 py-2.5 rounded-xl bg-[#FF5722] text-white text-xs font-bold">Mulai Belanja</button>
                </div>
              ) : (
                <div className="space-y-3">
                  {visibleOrders.map((order) => (
                    <article key={order.id} className="bg-white rounded-2xl border border-slate-100 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[10px] text-slate-400">{new Date(order.createdAt).toLocaleString('id-ID')}</p>
                          <h2 className="text-xs font-extrabold mt-1">{order.id}</h2>
                        </div>
                        <span className="text-[10px] font-bold text-amber-600 bg-amber-50 rounded-full px-2.5 py-1">{order.status}</span>
                      </div>
                        <div className="grid grid-cols-4 gap-1 mt-4">
                          {['Belum Bayar', 'Dikemas', 'Dikirim', 'Selesai'].map((status, index) => {
                            const activeIndex = ['Belum Bayar', 'Dikemas', 'Dikirim', 'Selesai'].indexOf(order.status);
                            return <button type="button" key={status} onClick={() => setOrders((items) => items.map((item) => item.id === order.id ? { ...item, status } : item))} className={`text-center ${index <= activeIndex ? 'text-emerald-600' : 'text-slate-300'}`}><CheckCircle2 size={15} className="mx-auto mb-1" /><span className="text-[8px]">{status}</span></button>;
                          })}
                        </div>
                      <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar">
                        {order.items.map((item) => (
                          <img key={item.id} src={getProductImage(item)} alt={item.nama_produk} className="w-12 h-12 rounded-lg object-cover bg-slate-100" onError={(event) => handleProductImageError(event, getProductImage(item, false))} />
                        ))}
                      </div>
                      <div className="flex justify-between text-xs mt-3 pt-3 border-t border-slate-100">
                        <span className="text-slate-500">{order.items.reduce((quantity, item) => quantity + item.quantity, 0)} barang · {order.shippingName}</span>
                        <strong>{formatRupiah(order.total)}</strong>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {screen === 'profile' && (
          <div className="flex-1 flex flex-col bg-[#F8FAFC]">
            <div className="flex items-center gap-3 p-5 bg-white border-b border-slate-100">
              <button onClick={() => setScreen(userRole === 'admin' ? 'admin' : 'home')} className="p-1.5 rounded-lg text-slate-600 cursor-pointer" aria-label="Kembali">
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-base font-extrabold text-[#1E293B]">Akun Saya</h1>
            </div>
            <div className="p-5 space-y-3">
              <div className="bg-white rounded-2xl p-5 border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-orange-50 text-[#FF5722] flex items-center justify-center"><User size={22} /></div>
                <div className="min-w-0">
                  <h2 className="text-sm font-extrabold truncate">{user?.email || email || 'Pengguna TokoVariasi'}</h2>
                  <p className="text-xs text-slate-500 capitalize mt-1">{userRole}</p>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2 bg-white rounded-2xl p-4 border border-slate-100 text-center">
                {['Belum Bayar', 'Dikemas', 'Dikirim', 'Selesai'].map((status) => (
                  <button key={status} onClick={() => { setOrderStatus(status); setScreen('orders'); }} className="min-w-0">
                    <span className="block text-lg font-extrabold text-[#FF5722]">{orders.filter((order) => order.status === status).length}</span>
                    <span className="text-[9px] leading-tight text-slate-500">{status}</span>
                  </button>
                ))}
              </div>
              <button onClick={() => setScreen('orders')} className="w-full bg-white rounded-xl p-4 border border-slate-100 flex justify-between items-center text-sm font-semibold">
                Pesanan Saya <ChevronRight size={17} className="text-slate-400" />
              </button>
              <button onClick={handleLogout} className="w-full bg-white rounded-xl p-4 border border-slate-100 flex items-center gap-3 text-sm font-semibold text-red-500">
                <LogOut size={17} /> Keluar dari akun
              </button>
            </div>
          </div>
        )}

        {screen === 'chat' && (
          <div className="flex-1 min-h-0 flex flex-col bg-[#F8FAFC]">
            <div className="flex items-center gap-3 p-4 md:px-8 bg-white border-b border-slate-100">
              <button onClick={() => setScreen(selectedProduct ? 'detail' : 'home')} className="p-1.5 rounded-lg text-slate-600" aria-label="Kembali"><ArrowLeft size={20} /></button>
              <div className="w-9 h-9 rounded-full bg-[#1E293B] text-[#FF5722] flex items-center justify-center font-black text-xs">2P</div>
              <div className="flex-1"><h1 className="text-sm font-extrabold">2Putra Racing Garage</h1><p className="text-[10px] text-emerald-600">● Online · biasanya membalas cepat</p></div>
            </div>
            {(selectedProduct || products[0]) && (
              <button onClick={() => { if (!selectedProduct) setSelectedProduct(products[0]); setScreen('detail'); }} className="m-4 md:mx-8 p-3 bg-white border border-slate-100 rounded-xl flex items-center gap-3 text-left">
                <img src={getProductImage(selectedProduct || products[0])} alt="" className="w-12 h-12 rounded-lg object-cover bg-slate-100" onError={(event) => handleProductImageError(event, getProductImage(selectedProduct || products[0], false))} />
                <span className="flex-1 min-w-0"><span className="block text-[10px] text-slate-400">Produk yang ditanyakan</span><strong className="block text-xs truncate">{(selectedProduct || products[0]).nama_produk}</strong><span className="text-xs text-[#FF5722] font-bold">{formatRupiah((selectedProduct || products[0]).harga)}</span></span>
                <ChevronRight size={16} className="text-slate-400" />
              </button>
            )}
            <div className="flex-1 overflow-y-auto p-4 md:px-8 space-y-3">
              <p className="text-center text-[10px] text-slate-400">Hari ini</p>
              {chatMessages.map((message, index) => (
                <div key={`${message.time}-${index}`} className={`flex ${message.from === 'buyer' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 ${message.from === 'buyer' ? 'bg-[#FF5722] text-white rounded-br-sm' : 'bg-white text-slate-700 border border-slate-100 rounded-bl-sm'}`}>
                    <p className="text-xs leading-relaxed">{message.text}</p><p className={`text-[9px] mt-1 text-right ${message.from === 'buyer' ? 'text-orange-100' : 'text-slate-400'}`}>{message.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={sendChatMessage} className="sticky bottom-0 flex gap-2 p-3 md:px-8 bg-white border-t border-slate-100">
              <input value={chatText} onChange={(event) => setChatText(event.target.value)} placeholder="Tulis pesan..." className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs outline-none focus:border-[#FF5722]" />
              <button type="submit" className="w-11 h-11 flex items-center justify-center rounded-xl bg-[#FF5722] text-white" aria-label="Kirim pesan"><Send size={17} /></button>
            </form>
          </div>
        )}

        {/* ==================== LAYAR 03: DETAIL VARIASI ==================== */}
        {screen === 'detail' && selectedProduct && (
          <div className="flex-1 flex flex-col justify-between bg-white">
            <div className="overflow-y-auto">
              <div className="flex items-center justify-between p-4 border-b border-slate-100">
                <button onClick={() => setScreen('home')} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                  <ArrowLeft size={20} />
                </button>
                <span className="text-sm font-bold text-[#1E293B]">Detail Variasi</span>
                <button className="p-1.5 rounded-lg text-slate-400">
                  <Heart size={20} />
                </button>
              </div>

              <div className="p-4 md:p-8 md:grid md:grid-cols-2 md:gap-10">
                <div>
                <div className="relative w-full h-52 rounded-2xl bg-slate-100 overflow-hidden mb-4">
                  <span className="absolute top-3 left-3 bg-[#1E293B] text-white text-[9px] font-bold px-2.5 py-1 rounded-md">
                    CNC & AFTERMARKET
                  </span>
                  <img
                    src={getProductImage(selectedProduct)}
                    alt={selectedProduct.nama_produk}
                    className="w-full h-full object-cover"
                    onError={(event) => handleProductImageError(event, getProductImage(selectedProduct, false))}
                  />
                </div>
                <div className="hidden md:grid grid-cols-4 gap-3">
                  {[0, 1, 2, 3].map((image) => (
                    <div key={image} className={`h-20 rounded-xl overflow-hidden border ${image === 0 ? 'border-[#FF5722]' : 'border-slate-100'}`}>
                      <img src={getProductImage(selectedProduct)} alt={`${selectedProduct.nama_produk} tampilan ${image + 1}`} className="w-full h-full object-cover" onError={(event) => handleProductImageError(event, getProductImage(selectedProduct, false))} />
                    </div>
                  ))}
                </div>
                </div>

                <div className="md:pt-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#FF5722] mb-1">
                  TIPE MOTOR: {selectedProduct.merk} • {selectedProduct.kategori}
                </p>
                <h1 className="text-xl font-extrabold text-[#1E293B] mb-2">{selectedProduct.nama_produk}</h1>

                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-md">
                    • Stok Ready: {selectedProduct.stok}
                  </span>
                  <span className="text-xs font-bold text-amber-500 flex items-center gap-1"><Star size={13} fill="currentColor" />4.9 <span className="text-slate-400 font-normal">(Terjual {selectedProduct.terjual || '90+'})</span></span>
                </div>

                <div className="flex items-center gap-2 mb-5">
                  <p className="text-2xl font-black text-[#1E293B]">{formatRupiah(selectedProduct.harga)}</p>
                  <span className="text-[10px] font-bold text-white bg-[#FF5722] rounded px-2 py-1">-15%</span>
                  <span className="text-xs text-slate-400 line-through">{formatRupiah(Number(selectedProduct.harga) * 1.15)}</span>
                </div>

                <div className="mb-5">
                  <h3 className="text-xs font-bold text-[#1E293B] mb-2">Plug & Play (PnP) untuk motor:</h3>
                  <div className="flex flex-wrap gap-2">
                    {(selectedProduct.deskripsi_motor || 'Vario 150/160 • NMAX/Aerox • Beat • CBR150R').split('•').map((motor) => {
                      const compatibility = motor.trim();
                      const chosen = selectedCompatibility === compatibility;
                      return <button type="button" key={compatibility} onClick={() => setSelectedCompatibility(compatibility)} className={`text-[11px] px-2.5 py-1.5 rounded-lg font-semibold border ${chosen ? 'bg-orange-50 border-[#FF5722] text-[#FF5722]' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>{compatibility}</button>;
                    })}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2 text-xs">
                  <h3 className="font-bold text-[#1E293B] mb-2">Spesifikasi part</h3>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Kode SKU</span>
                    <span className="font-bold text-slate-700">{selectedProduct.sku}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Jenis Motor</span>
                    <span className="font-semibold text-slate-700">{selectedProduct.merk}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Kategori</span>
                    <span className="font-semibold text-slate-700">{selectedProduct.kategori}</span>
                  </div>
                </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 p-3 md:px-8 md:py-4 border-t border-slate-100 bg-white flex gap-2">
              <button onClick={() => setScreen('chat')} className="flex-1 py-3 rounded-xl border border-[#FF5722] text-[#FF5722] font-bold text-xs md:text-sm"><MessageCircle size={16} className="inline mr-1" />Chat Penjual</button>
              <button
                onClick={() => {
                  addToCart(selectedProduct);
                  setScreen('home');
                }}
                className="flex-1 py-3 rounded-xl bg-orange-50 text-[#FF5722] font-bold text-xs md:text-sm"
              >
                + Keranjang
              </button>
              <button
                onClick={() => {
                  if (!cart.some((item) => item.id === selectedProduct.id)) addToCart(selectedProduct);
                  setSelectedCartIds((ids) => ids.includes(selectedProduct.id) ? ids : [...ids, selectedProduct.id]);
                  setScreen('checkout');
                }}
                className="flex-1 py-3 rounded-xl bg-[#FF5722] text-white font-bold text-xs md:text-sm shadow-md shadow-orange-500/20"
              >
                Beli Sekarang
              </button>
            </div>
          </div>
        )}

        {/* ==================== LAYAR 04: MANAJEMEN PRODUK (ADMIN) ==================== */}
        {screen === 'admin' && (
          <div className="flex-1 flex flex-col justify-between bg-[#F8FAFC] relative">
            <div className="p-4 md:p-8 pb-24 overflow-y-auto space-y-4">
              <div className="flex items-center justify-between">
                <span className="bg-[#1E293B] text-white text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 rounded">
                  Admin TokoVariasi2Putra
                </span>
                <button onClick={handleLogout} className="p-2 bg-white border border-slate-200 rounded-xl text-slate-600 cursor-pointer">
                  <LogOut size={16} />
                </button>
              </div>

              <div>
                <h1 className="text-xl font-extrabold text-[#1E293B]">Manajemen Variasi</h1>
                <p className="text-xs text-slate-500">Kelola stok CNC & aftermarket Matic, Bebek, Sport.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80">
                  <p className="text-2xl font-black text-[#1E293B]">{products.length}</p>
                  <p className="text-[11px] text-slate-400 font-medium">Item variasi</p>
                </div>
                <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80">
                  <p className="text-2xl font-black text-[#1E293B]">{totalStok}</p>
                  <p className="text-[11px] text-slate-400 font-medium">Total stok</p>
                </div>
              </div>

              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari nama part atau SKU..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF5722]"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2.5">
                  <h3 className="text-xs font-extrabold text-[#1E293B]">Daftar part variasi</h3>
                  <span className="text-[10px] text-slate-400">{filteredProducts.length} produk</span>
                </div>

                <div className="space-y-2.5">
                  {filteredProducts.map((item) => (
                    <div key={item.id} className="bg-white p-3 rounded-2xl border border-slate-200/70 flex items-center justify-between gap-3">
                      <img
                        src={getProductImage(item)}
                        alt={item.nama_produk}
                        className="w-14 h-14 rounded-xl object-cover bg-slate-100 shrink-0"
                        onError={(event) => handleProductImageError(event, getProductImage(item, false))}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-[#1E293B] truncate">{item.nama_produk}</h4>
                        <p className="text-[10px] text-slate-400 font-mono">{item.sku} • {item.merk}</p>
                        <p className="text-xs font-extrabold text-[#1E293B] mt-0.5">{formatRupiah(item.harga)}</p>
                        <span className="inline-block text-[10px] font-semibold text-emerald-600 mt-0.5">
                          Stok: {item.stok} • {item.kategori}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <button
                          onClick={() => openEditForm(item)}
                          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(item)}
                          className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={openAddForm}
              className="absolute bottom-16 right-5 w-12 h-12 rounded-2xl bg-[#FF5722] hover:bg-[#e64a19] text-white shadow-lg shadow-orange-500/30 flex items-center justify-center cursor-pointer"
            >
              <Plus size={24} />
            </button>

            <div className="bg-white border-t border-slate-200 px-8 py-2.5 flex justify-between items-center text-[10px] font-semibold">
              <button className="flex flex-col items-center gap-1 text-[#FF5722]">
                <LayoutGrid size={18} /> Produk
              </button>
              <button onClick={() => setScreen('home')} className="flex flex-col items-center gap-1 text-slate-400 cursor-pointer">
                <BarChart3 size={18} /> Lihat Toko
              </button>
              <button onClick={() => setScreen('profile')} className="flex flex-col items-center gap-1 text-slate-400 cursor-pointer">
                <User size={18} /> Akun
              </button>
            </div>
          </div>
        )}

        {/* ==================== LAYAR 05: TAMBAH / EDIT VARIASI ==================== */}
        {screen === 'form' && (
          <div className="flex-1 flex flex-col justify-between bg-white">
            <form onSubmit={handleSaveProduct} className="flex-1 flex flex-col justify-between p-5 overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setScreen('admin')} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                    <ArrowLeft size={20} />
                  </button>
                  <h1 className="text-base font-extrabold text-[#1E293B]">
                    {editingProduct ? 'Edit Part Variasi' : 'Tambah Part Variasi'}
                  </h1>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Part Variasi</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Master Rem Radial RCB S1 CNC"
                    value={formData.nama_produk}
                    onChange={(e) => setFormData({ ...formData, nama_produk: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kode SKU</label>
                  <input
                    type="text"
                    required
                    placeholder="2P-CNC-001"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis Motor</label>
                    <select
                      value={formData.merk}
                      onChange={(e) => setFormData({ ...formData, merk: e.target.value })}
                      className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="Matic">Matic</option>
                      <option value="Bebek">Bebek</option>
                      <option value="Sport">Sport</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori Variasi</label>
                    <select
                      value={formData.kategori}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="CNC Part">CNC Part</option>
                      <option value="Pengereman">Pengereman</option>
                      <option value="Kaki-Kaki">Kaki-Kaki</option>
                      <option value="Lampu & Bodi">Lampu & Bodi</option>
                      <option value="Knalpot">Knalpot</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Harga (Rp)</label>
                    <input
                      type="number"
                      required
                      placeholder="245000"
                      value={formData.harga}
                      onChange={(e) => setFormData({ ...formData, harga: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Stok</label>
                    <input
                      type="number"
                      required
                      placeholder="15"
                      value={formData.stok}
                      onChange={(e) => setFormData({ ...formData, stok: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Foto Produk</label>
                  <div className="flex items-center gap-3 p-3 border border-dashed border-slate-300 rounded-xl bg-slate-50">
                    <img
                      src={imagePreviewUrl || formData.gambar_url || PRODUCT_IMAGE_FALLBACK}
                      alt="Pratinjau foto produk"
                      className="w-14 h-14 rounded-lg object-cover bg-white shrink-0"
                      onError={(event) => handleProductImageError(event, getCategoryImage(formData.kategori))}
                    />
                    <div className="min-w-0 flex-1">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleProductImageChange}
                        className="w-full text-[10px] text-slate-500 file:mr-2 file:px-2 file:py-1.5 file:rounded-md file:border-0 file:bg-white file:text-[10px] file:font-semibold file:text-slate-700"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">
                        {selectedImageFile ? selectedImageFile.name : 'JPG, PNG, atau WebP · Maks. 5 MB'}
                      </p>
                    </div>
                    <ImageIcon size={18} className="text-slate-400 shrink-0" />
                  </div>
                  <label className="block text-[10px] font-semibold text-slate-500 mt-2 mb-1">Atau masukkan URL/path foto</label>
                  <input
                    type="text"
                    placeholder="/images/handle-cnc.jpg"
                    value={formData.gambar_url}
                    onChange={(e) => {
                      clearSelectedImage();
                      setFormData({ ...formData, gambar_url: e.target.value });
                    }}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Motor yang Cocok (PnP)</label>
                  <input
                    type="text"
                    placeholder="NMAX 155 • Aerox 155 • Vario 150"
                    value={formData.deskripsi_motor}
                    onChange={(e) => setFormData({ ...formData, deskripsi_motor: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProduct}
                className="w-full py-3.5 mt-5 rounded-xl bg-[#FF5722] text-white font-bold text-sm shadow-md shadow-orange-500/20 cursor-pointer"
              >
                {savingProduct ? 'Mengunggah dan menyimpan...' : 'Simpan Variasi'}
              </button>
            </form>
          </div>
        )}

        {/* ==================== LAYAR 06: MODAL KONFIRMASI HAPUS ==================== */}
        {isVoucherOpen && (
          <div className="fixed inset-0 z-40 bg-slate-900/50 flex items-end md:items-center justify-center p-0 md:p-6">
            <div className="w-full md:max-w-lg bg-white rounded-t-3xl md:rounded-3xl p-5 md:p-7 shadow-2xl">
              <div className="flex items-center justify-between mb-5">
                <div><h2 className="text-base font-extrabold">Pilih Voucher</h2><p className="text-xs text-slate-500 mt-1">Gunakan promo untuk belanja part favoritmu.</p></div>
                <button onClick={() => setIsVoucherOpen(false)} aria-label="Tutup voucher" className="p-2 rounded-full bg-slate-100"><X size={17} /></button>
              </div>
              {['Gratis Ongkir Rp 0', 'Diskon CNC 15%'].map((voucher) => (
                <button key={voucher} onClick={() => { setSelectedVoucher(voucher); setIsVoucherOpen(false); }} className={`w-full flex items-center gap-3 p-4 mb-3 rounded-2xl border text-left ${selectedVoucher === voucher ? 'border-[#FF5722] bg-orange-50' : 'border-slate-200'}`}>
                  <span className="w-10 h-10 rounded-xl bg-orange-100 text-[#FF5722] flex items-center justify-center"><TicketPercent size={19} /></span>
                  <span className="flex-1"><strong className="block text-sm">{voucher}</strong><span className="text-[10px] text-slate-500">{voucher.startsWith('Gratis') ? 'Ongkir gratis untuk pengiriman reguler' : `Potongan ${formatRupiah(Math.round(cartSubtotal * 0.15))} dari subtotal`}</span></span>
                  <ChevronRight size={17} className="text-slate-400" />
                </button>
              ))}
              <button onClick={() => { setSelectedVoucher(''); setIsVoucherOpen(false); }} className="w-full py-3 rounded-xl text-sm font-bold text-slate-500">Hapus voucher</button>
            </div>
          </div>
        )}

        {deleteTarget && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[1px] flex items-center justify-center p-6 z-50">
            <div className="bg-white rounded-3xl p-6 w-full max-w-[320px] shadow-2xl">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center mb-4">
                <Trash2 size={20} />
              </div>
              <h3 className="text-base font-extrabold text-[#1E293B] mb-1.5">Hapus Part Variasi?</h3>
              <p className="text-xs text-slate-500 leading-relaxed mb-3">
                Yakin ingin menghapus <span className="font-bold text-slate-700">{deleteTarget.nama_produk} ({deleteTarget.sku})</span> dari TokoVariasi2Putra?
              </p>
              <div className="bg-slate-50 text-[10px] text-slate-500 px-3 py-2 rounded-lg mb-5">
                Tindakan ini tidak dapat dibatalkan.
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={confirmDelete}
                  className="py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-xs font-bold text-white cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}