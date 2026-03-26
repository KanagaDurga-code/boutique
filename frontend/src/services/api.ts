// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
        ? 'http://localhost:5000/api' 
        : '/api');



// Helper function to get auth headers
const getAuthHeaders = (): HeadersInit => {
    const token = localStorage.getItem('authToken');
    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
};

// Generic API request handler
async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, {
        ...options,
        headers: {
            ...getAuthHeaders(),
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'API request failed');
    }

    return data;
}

// Auth API
export const authAPI = {
    login: async (email: string, password: string) => {
        const response = await apiRequest<{
            success: boolean;
            user: any;
            token: string;
        }>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        if (response.token) {
            localStorage.setItem('authToken', response.token);
        }

        return response;
    },

    register: async (name: string, email: string, password: string, phone?: string, address?: string) => {
        const response = await apiRequest<{
            success: boolean;
            user: any;
            token: string;
        }>('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password, phone, address })
        });

        if (response.token) {
            localStorage.setItem('authToken', response.token);
        }

        return response;
    },

    getMe: async () => {
        return apiRequest<{ success: boolean; user: any }>('/auth/me');
    },

    updateProfile: async (data: { name?: string; phone?: string; address?: string }) => {
        return apiRequest<{ success: boolean; user: any }>('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    logout: () => {
        localStorage.removeItem('authToken');
    }
};

interface CheckoutResponse {
    success: boolean;
    orders: any[];
    message?: string;
}

// Orders API
export const ordersAPI = {
    create: async (orderData: any) => {
        return apiRequest<{ success: boolean; order: any }>('/orders', {
            method: 'POST',
            body: JSON.stringify(orderData)
        });
    },

    getMyOrders: async () => {
        return apiRequest<{ success: boolean; orders: any[] }>('/orders');
    },

    getOrderById: async (id: string) => {
        return apiRequest<{ success: boolean; order: any }>(`/orders/${id}`);
    },

    // Admin only
    getAllOrders: async (status?: string, page = 1, limit = 20) => {
        const params = new URLSearchParams();
        if (status) params.append('status', status);
        params.append('page', page.toString());
        params.append('limit', limit.toString());

        return apiRequest<{
            success: boolean;
            orders: any[];
            total: number;
            pages: number;
            currentPage: number;
        }>(`/orders/all?${params}`);
    },

    updateStatus: async (id: string, status: string) => {
        return apiRequest<{ success: boolean; order: any }>(`/orders/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    },

    cancelOrder: async (id: string) => {
        return apiRequest<{ success: boolean; message: string }>(`/orders/${id}`, {
            method: 'DELETE'
        });
    },

    getStats: async () => {
        return apiRequest<{
            success: boolean;
            stats: {
                totalOrders: number;
                todayOrders: number;
                placedOrders: number;
                stitchingOrders: number;
                readyOrders: number;
                deliveredOrders: number;
                totalRevenue: number;
            };
        }>('/orders/stats/summary');
    },

    checkout: async (data: { address: string; phone: string; paymentMethod: string }) => {
        return apiRequest<CheckoutResponse>('/orders/checkout', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
};

// Cart API
export const cartAPI = {
    get: async () => {
        return apiRequest<{
            success: boolean;
            cart: { items: any[]; totalItems: number; totalPrice: number };
        }>('/cart');
    },

    addItem: async (item: any) => {
        return apiRequest<{
            success: boolean;
            cart: { items: any[]; totalItems: number; totalPrice: number };
        }>('/cart/add', {
            method: 'POST',
            body: JSON.stringify(item)
        });
    },

    removeItem: async (itemId: string) => {
        return apiRequest<{
            success: boolean;
            cart: { items: any[]; totalItems: number; totalPrice: number };
        }>(`/cart/${itemId}`, {
            method: 'DELETE'
        });
    },

    clear: async () => {
        return apiRequest<{
            success: boolean;
            cart: { items: any[]; totalItems: number; totalPrice: number };
        }>('/cart', {
            method: 'DELETE'
        });
    }
};

// Fabrics API
export const fabricsAPI = {
    getAll: async () => {
        return apiRequest<{ success: boolean; fabrics: any[] }>('/fabrics');
    },

    getById: async (id: string) => {
        return apiRequest<{ success: boolean; fabric: any }>(`/fabrics/${id}`);
    },

    // Admin only
    create: async (fabricData: any) => {
        return apiRequest<{ success: boolean; fabric: any }>('/fabrics', {
            method: 'POST',
            body: JSON.stringify(fabricData)
        });
    },

    update: async (id: string, fabricData: any) => {
        return apiRequest<{ success: boolean; fabric: any }>(`/fabrics/${id}`, {
            method: 'PUT',
            body: JSON.stringify(fabricData)
        });
    },

    delete: async (id: string) => {
        return apiRequest<{ success: boolean; message: string }>(`/fabrics/${id}`, {
            method: 'DELETE'
        });
    },

    updateStock: async (id: string, stockInMeters: number) => {
        return apiRequest<{ success: boolean; fabric: any }>(`/fabrics/${id}/stock`, {
            method: 'PUT',
            body: JSON.stringify({ stockInMeters })
        });
    }
};

// Designs API
export const designsAPI = {
    getAll: async (category?: string) => {
        const params = category ? `?category=${category}` : '';
        return apiRequest<{ success: boolean; designs: any[] }>(`/designs${params}`);
    },

    getById: async (id: string) => {
        return apiRequest<{ success: boolean; design: any }>(`/designs/${id}`);
    },

    getCategories: async () => {
        return apiRequest<{ success: boolean; categories: string[] }>('/designs/categories/list');
    },

    // Admin only
    create: async (designData: any) => {
        return apiRequest<{ success: boolean; design: any }>('/designs', {
            method: 'POST',
            body: JSON.stringify(designData)
        });
    },

    update: async (id: string, designData: any) => {
        return apiRequest<{ success: boolean; design: any }>(`/designs/${id}`, {
            method: 'PUT',
            body: JSON.stringify(designData)
        });
    },

    delete: async (id: string) => {
        return apiRequest<{ success: boolean; message: string }>(`/designs/${id}`, {
            method: 'DELETE'
        });
    }
};

// Health check
export const healthCheck = async () => {
    return apiRequest<{ status: string; message: string; timestamp: string }>('/health');
};

export default {
    auth: authAPI,
    orders: ordersAPI,
    cart: cartAPI,
    fabrics: fabricsAPI,
    designs: designsAPI,
    healthCheck
};
