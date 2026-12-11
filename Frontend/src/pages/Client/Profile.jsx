import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar } from '@mantine/core'
import {
    User, ShoppingBag, Heart, MapPin, Settings, LogOut,
    Package, ChevronRight, Edit3, Shield, Star, Sparkles,
    Phone, Mail, Calendar, Loader2, Camera, Bell, CreditCard,
    Clock, CheckCircle2, Truck, XCircle
} from 'lucide-react'
import { clearUser } from '../../feature/userSlice'
import { clearCart } from '../../feature/cartSlice'
import { getCustomerOrders } from '../../services/OrderServices'
import { toast } from 'react-hot-toast'
import { isCustomerProfileComplete, openProfileCompletion } from '../../utils/profileCompletion'
import { logoutUser } from '../../services/UserServices'

const ORDER_STATUS_BADGE = {
    PLACED: { label: 'Placed', cls: 'bg-blue-50 text-blue-700 border-blue-200', icon: Clock },
    CONFIRMED: { label: 'Confirmed', cls: 'bg-sky-50 text-sky-700 border-sky-200', icon: CheckCircle2 },
    PACKED: { label: 'Packed', cls: 'bg-violet-50 text-violet-700 border-violet-200', icon: Package },
    SHIPPED: { label: 'Shipped', cls: 'bg-amber-50 text-amber-700 border-amber-200', icon: Truck },
    DELIVERED: { label: 'Delivered', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
    CANCELLED: { label: 'Cancelled', cls: 'bg-red-50 text-red-700 border-red-200', icon: XCircle },
}

const QUICK_LINKS = [
    { label: 'My Orders', icon: Package, to: '/orders', desc: 'Track & manage orders' },
    { label: 'Wishlist', icon: Heart, to: '/wishlist', desc: 'Your saved items' },
    { label: 'Cart', icon: ShoppingBag, to: '/cart', desc: 'Review your cart' },
    { label: 'New Arrivals', icon: Sparkles, to: '/category/new', desc: 'Latest collections' },
]

function Profile() {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const user = useSelector((s) => s.user?.user)
    const cartTotal = useSelector((s) => s.cart?.totalQuantity || 0)
    const wishlistTotal = useSelector((s) => s.wishlist?.items?.length || 0)

    const [recentOrders, setRecentOrders] = useState([])
    const [loadingOrders, setLoadingOrders] = useState(false)
    const [totalOrders, setTotalOrders] = useState(0)

    useEffect(() => {
        if (!user) { navigate('/login'); return }
        const fetchOrders = async () => {
            setLoadingOrders(true)
            try {
                const res = await getCustomerOrders(user._id, { limit: 3, page: 1 })
                const orders = res?.orders || (Array.isArray(res) ? res : [])
                setRecentOrders(orders.slice(0, 3))
                setTotalOrders(res?.total || res?.count || orders.length)
            } catch { setRecentOrders([]) } finally { setLoadingOrders(false) }
        }
        fetchOrders()
    }, [user, navigate])

    const handleLogout = async () => {
        try {
            await logoutUser()
        } catch (error) {
            toast.error(error?.message || 'Could not end your server session.')
        }
        dispatch(clearUser())
        dispatch(clearCart())
        localStorage.removeItem('token')
        localStorage.removeItem('adminToken')
        localStorage.removeItem('adminUser')
        localStorage.removeItem('cartItems')
        toast.success('Logged out successfully')
        navigate('/login')
    }

    if (!user) return null

    const initials = user.name ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : 'U'
    const memberSince = user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'Member'

    return (
        <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-amber-50/30 to-neutral-100 font-body">

            {/* ── Hero Banner ── */}
            <div className="relative overflow-hidden bg-gradient-to-r from-neutral-950 via-neutral-800 to-amber-900">
                {/* Decorative blobs */}
                <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-10 -left-10 w-56 h-56 rounded-full bg-amber-700/10 blur-2xl pointer-events-none" />

                <div className="relative max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
                    <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6">

                        {/* Avatar */}
                        <div className="relative shrink-0">
                            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full ring-4 ring-amber-400/60 ring-offset-4 ring-offset-neutral-900 overflow-hidden bg-amber-800 flex items-center justify-center">
                                {user.avatar ? (
                                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-white text-3xl font-bold">{initials}</span>
                                )}
                            </div>
                        </div>

                        {/* Name & meta */}
                        <div className="flex-1 text-center sm:text-left">
                            <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                                <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
                                    {user.name || 'My Account'}
                                </h1>
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-semibold uppercase tracking-wider">
                                    {user.role === 'admin' ? 'Admin' : 'Member'}
                                </span>
                            </div>
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-neutral-400 text-sm mt-1">
                                {user.email && (
                                    <span className="flex items-center gap-1.5">
                                        <Mail className="w-3.5 h-3.5 text-amber-400" />
                                        {user.email}
                                    </span>
                                )}
                                {user.phone && (
                                    <span className="flex items-center gap-1.5">
                                        <Phone className="w-3.5 h-3.5 text-amber-400" />
                                        {user.phone}
                                    </span>
                                )}
                                <span className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                                    Since {memberSince}
                                </span>
                            </div>
                        </div>

                        {/* Edit button */}
                        <button type="button" onClick={openProfileCompletion} className="shrink-0 flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 bg-white/10 text-white text-sm font-medium hover:bg-white/20 transition-all backdrop-blur-sm">
                            <Edit3 className="w-4 h-4" />
                            <span>Edit Profile</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Main Content ── */}
            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-6">

                {user.role === 'customer' && !isCustomerProfileComplete(user) && (
                    <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-gradient-to-r from-white to-amber-50 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
                        <div>
                            <p className="text-sm font-semibold text-neutral-900">Your profile is waiting for a few details</p>
                            <p className="mt-1 text-xs leading-5 text-neutral-500">Add them whenever you’re ready. It’s optional and won’t affect shopping.</p>
                        </div>
                        <button type="button" onClick={openProfileCompletion} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-amber-700">
                            Complete Profile <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                    {[
                        { label: 'Orders', value: totalOrders, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
                        { label: 'Wishlist', value: wishlistTotal, icon: Heart, color: 'text-rose-600', bg: 'bg-rose-50' },
                        { label: 'Cart', value: cartTotal, icon: ShoppingBag, color: 'text-amber-600', bg: 'bg-amber-50' },
                    ].map((stat) => (
                        <div key={stat.label} className="bg-white rounded-2xl p-4 sm:p-5 border border-neutral-200/80 shadow-xs flex flex-col items-center gap-2 text-center">
                            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                                <stat.icon className={`w-5 h-5 ${stat.color}`} />
                            </div>
                            <span className="text-2xl font-bold text-neutral-900">{stat.value}</span>
                            <span className="text-xs text-neutral-500 font-medium">{stat.label}</span>
                        </div>
                    ))}
                </div>

                {/* Quick Links */}
                <div>
                    <h2 className="text-base font-semibold text-neutral-700 mb-3 px-1">Quick Access</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {QUICK_LINKS.map((link) => (
                            <Link
                                key={link.label}
                                to={link.to}
                                className="group bg-white border border-neutral-200/80 rounded-2xl p-4 hover:border-amber-400/60 hover:shadow-md transition-all duration-300 flex flex-col gap-3"
                            >
                                <div className="w-10 h-10 rounded-xl bg-amber-50 group-hover:bg-amber-100 transition-colors flex items-center justify-center">
                                    <link.icon className="w-5 h-5 text-amber-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-neutral-900 group-hover:text-amber-700 transition-colors">{link.label}</p>
                                    <p className="text-[11px] text-neutral-400 mt-0.5">{link.desc}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Recent Orders */}
                <div>
                    <div className="flex items-center justify-between mb-3 px-1">
                        <h2 className="text-base font-semibold text-neutral-700">Recent Orders</h2>
                        <Link to="/orders" className="text-xs text-amber-600 font-medium hover:underline flex items-center gap-0.5">
                            View all <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    {loadingOrders ? (
                        <div className="bg-white rounded-2xl border border-neutral-200/80 p-8 flex items-center justify-center">
                            <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
                        </div>
                    ) : recentOrders.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-neutral-200/80 p-8 text-center">
                            <Package className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
                            <p className="text-neutral-500 text-sm font-medium">No orders yet</p>
                            <p className="text-neutral-400 text-xs mt-1 mb-4">Start shopping to see your orders here</p>
                            <Link to="/" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-950 text-white text-xs font-semibold hover:bg-amber-600 transition-all">
                                <ShoppingBag className="w-3.5 h-3.5" />
                                Shop Now
                            </Link>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden shadow-xs divide-y divide-neutral-100">
                            {recentOrders.map((order) => {
                                const statusCfg = ORDER_STATUS_BADGE[order.status] || ORDER_STATUS_BADGE.PLACED
                                const StatusIcon = statusCfg.icon
                                const orderItems = order.orderItems || order.items || []
                                const firstItem = orderItems[0]
                                const firstProduct = firstItem?.product || firstItem || {}
                                const firstVariant = firstItem?.variant || {}
                                const firstImage = firstVariant.coverImage || firstVariant.images?.[0] || firstProduct.coverImage || firstProduct.images?.[0] || '/images/hero_banner_1.jpg'
                                return (
                                    <div key={order._id} className="flex items-center gap-4 px-4 sm:px-5 py-4 hover:bg-neutral-50 transition-colors">
                                        {/* Order image */}
                                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-neutral-100 overflow-hidden shrink-0 border border-neutral-200">
                                            <img
                                                src={firstImage}
                                                alt={firstProduct.name || 'Order'}
                                                className="w-full h-full object-cover"
                                                onError={(e) => { e.target.src = '/images/hero_banner_1.jpg' }}
                                            />
                                        </div>

                                        {/* Details */}
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-neutral-900 truncate">
                                                {firstProduct.name || `Order #${order._id?.slice(-6)}`}
                                            </p>
                                            <p className="text-xs text-neutral-400 mt-0.5">
                                                {orderItems.length} item{orderItems.length !== 1 ? 's' : ''} ·{' '}
                                                {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </p>
                                            <div className={`inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full border text-[10px] font-semibold ${statusCfg.cls}`}>
                                                <StatusIcon className="w-3 h-3" />
                                                {statusCfg.label}
                                            </div>
                                        </div>

                                        {/* Amount */}
                                        <div className="text-right shrink-0">
                                            <p className="text-sm font-bold text-neutral-900">₹{(order.totalAmount || 0).toLocaleString('en-IN')}</p>
                                            <Link to="/orders" className="text-[11px] text-amber-600 hover:underline">Details</Link>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>

                {/* Account Settings */}
                <div>
                    <h2 className="text-base font-semibold text-neutral-700 mb-3 px-1">Account</h2>
                    <div className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden shadow-xs divide-y divide-neutral-100">
                        {[
                            { label: 'Notifications', icon: Bell, sub: 'Manage alerts & preferences', to: null },
                            { label: 'Payment Methods', icon: CreditCard, sub: 'Saved cards & UPI', to: null },
                            { label: 'Security', icon: Shield, sub: 'Password & login settings', to: null },
                        ].map((item) => (
                            <button
                                key={item.label}
                                onClick={() => item.to ? navigate(item.to) : toast('Coming soon!', { icon: '🛠️', duration: 1500 })}
                                className="w-full flex items-center gap-4 px-4 sm:px-5 py-4 hover:bg-neutral-50 transition-colors text-left"
                            >
                                <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center shrink-0">
                                    <item.icon className="w-4.5 h-4.5 text-neutral-600 w-[18px] h-[18px]" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-neutral-900">{item.label}</p>
                                    <p className="text-xs text-neutral-400">{item.sub}</p>
                                </div>
                                <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
                            </button>
                        ))}

                        {/* Logout */}
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-4 px-4 sm:px-5 py-4 hover:bg-red-50 transition-colors text-left group"
                        >
                            <div className="w-9 h-9 rounded-xl bg-red-50 group-hover:bg-red-100 flex items-center justify-center shrink-0 transition-colors">
                                <LogOut className="w-[18px] h-[18px] text-red-500" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-red-600">Sign Out</p>
                                <p className="text-xs text-neutral-400">Logout from your account</p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-red-300 shrink-0" />
                        </button>
                    </div>
                </div>

                <p className="text-center text-xs text-neutral-300 pb-4">
                    Cloth Shop · Your trusted fashion destination
                </p>
            </div>
        </div>
    )
}

export default Profile
