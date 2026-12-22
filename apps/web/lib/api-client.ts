/**
 * API Client for backend communication
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: string;
}

export interface AccountOrder {
  id: string;
  orderNumber: string;
  date: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total: number;
  itemCount: number;
  trackingNumber?: string;
  estimatedDelivery?: string;
}

export interface AccountSummary {
  memberSince: string;
  totalOrders: number;
  activeOrders: number;
  totalSpent: number;
  savedDesigns: number;
  recentOrders: AccountOrder[];
}

/** A basket line as the website keeps it (see contexts/cart-context.tsx). */
export interface CartLine {
  id: string;
  productId: string;
  name: string;
  slug: string;
  sku: string;
  quantity: number;
  price: number;
  image?: string;
  options: Record<string, string>;
  config?: { selection: Record<string, string>; quantity: number; deliveryId: string };
}

export interface Address {
  id: string;
  firstName: string;
  lastName: string;
  company: string | null;
  line1: string;
  line2: string | null;
  city: string;
  county: string | null;
  postcode: string;
  country: string;
  phone: string | null;
  isDefault: boolean;
}

export type AddressInput = {
  firstName: string;
  lastName: string;
  company?: string;
  line1: string;
  line2?: string;
  city: string;
  county?: string;
  postcode: string;
  country?: string;
  phone?: string;
  isDefault?: boolean;
};

export interface Discount {
  code: string;
  description: string;
  type: 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_SHIPPING';
  amount: number;
  freeShipping: boolean;
}

export interface OrderDetails {
  orderNumber: string;
  createdAt: string;
  status: string;
  subtotal: number;
  shippingAmount: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  estimatedDelivery: string | null;
  shippingAddress: Address;
  shipments: Shipment[];
  items: { name: string; image?: string; options: Record<string, string>; quantity: number; unitPrice: number; totalPrice: number; line: CartLine }[];
}

export interface Shipment {
  carrier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  status: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  events: { status: string; location: string | null; description: string | null; timestamp: string }[];
}

export interface SavedQuote {
  id: string;
  quoteNumber: string;
  createdAt: string;
  validUntil: string;
  expired: boolean;
  subtotal: number;
  total: number;
  notes: string | null;
  items: CartLine[];
}

// Staff admin pages (role ADMIN or STAFF)
export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PROCESSING'
  | 'ARTWORK_REQUIRED'
  | 'ARTWORK_APPROVED'
  | 'IN_PRODUCTION'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'FAILED';

export interface AdminOrder {
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: string;
  total: number;
  items: number;
  customer: { email: string; name: string };
  destination: string;
  delivery: string | null;
  tracking: { carrier: string | null; trackingNumber: string | null; trackingUrl: string | null } | null;
}

export interface AdminOrderUpdate {
  status: OrderStatus;
  message?: string;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  notify?: boolean;
}

export type PromotionType = 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_SHIPPING';

export interface AdminPromotion {
  id: string;
  name: string;
  type: PromotionType;
  value: number;
  minOrder: number | null;
  validUntil: string;
  active: boolean;
  expired: boolean;
  codes: { code: string; used: number; limit: number | null }[];
}

export interface NewPromotion {
  name: string;
  code: string;
  type: PromotionType;
  value: number;
  minOrder?: number;
  usageLimit?: number;
  validUntil: string;
  sendEmail?: boolean;
  subject?: string;
  message?: string;
}

interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

interface ApiError {
  message: string | string[];
  statusCode: number;
  error?: string;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;

    // Load token from localStorage on client side
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('access_token');
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('access_token', token);
      } else {
        localStorage.removeItem('access_token');
      }
    }
  }

  /** Keeps the access token for API calls and the refresh token for staying signed in. */
  private saveTokens(t: { accessToken: string; refreshToken: string }) {
    this.setToken(t.accessToken);
    if (typeof window !== 'undefined') localStorage.setItem('refresh_token', t.refreshToken);
  }

  getRefreshToken(): string | null {
    return typeof window !== 'undefined' ? localStorage.getItem('refresh_token') : null;
  }

  getToken(): string | null {
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);

      // Handle empty responses (204 No Content)
      if (response.status === 204) {
        return {} as T;
      }

      const data = await response.json();

      if (!response.ok) {
        const error: ApiError = data;
        // Validation errors come back as a list of messages.
        const message = Array.isArray(error.message) ? error.message.join('. ') : error.message;
        throw Object.assign(new Error(message || 'An error occurred'), { status: response.status });
      }

      return data as T;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network error occurred');
    }
  }

  // Authentication
  async login(email: string, password: string) {
    const response = await this.request<AuthResponse>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
    this.saveTokens(response);
    return response;
  }

  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    marketingEmails?: boolean;
  }) {
    const response = await this.request<AuthResponse>(
      '/api/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    this.saveTokens(response);
    return response;
  }

  async refreshToken(refreshToken: string) {
    const response = await this.request<{ accessToken: string; refreshToken: string }>(
      '/api/auth/refresh',
      {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      }
    );
    this.saveTokens(response);
    return response;
  }

  logout() {
    this.setToken(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
    }
  }

  // Products
  async getProducts(params?: {
    page?: number;
    limit?: number;
    category?: string;
    status?: string;
  }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.category) queryParams.append('category', params.category);
    if (params?.status) queryParams.append('status', params.status);

    const query = queryParams.toString();
    return this.request<{
      data: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
      };
    }>(`/api/products${query ? `?${query}` : ''}`);
  }

  async getProduct(idOrSlug: string) {
    return this.request<any>(`/api/products/${idOrSlug}`);
  }

  async searchProducts(query: string, params?: {
    page?: number;
    limit?: number;
    category?: string;
  }) {
    const queryParams = new URLSearchParams({ q: query });
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.category) queryParams.append('category', params.category);

    return this.request<{
      data: any[];
      query: string;
    }>(`/api/products/search?${queryParams.toString()}`);
  }

  async createProduct(data: any) {
    return this.request<any>('/api/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProduct(id: string, data: any) {
    return this.request<any>(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteProduct(id: string) {
    return this.request<void>(`/api/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Categories
  async getCategories() {
    return this.request<any[]>('/api/categories');
  }

  async getCategoryTree() {
    return this.request<any[]>('/api/categories/tree');
  }

  async getCategory(idOrSlug: string) {
    return this.request<any>(`/api/categories/${idOrSlug}`);
  }

  async createCategory(data: any) {
    return this.request<any>('/api/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCategory(id: string, data: any) {
    return this.request<any>(`/api/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCategory(id: string) {
    return this.request<void>(`/api/categories/${id}`, {
      method: 'DELETE',
    });
  }

  // Users
  async getCurrentUser() {
    return this.request<any>('/api/users/me');
  }

  async updateCurrentUser(data: { firstName?: string; lastName?: string; phone?: string }) {
    return this.request<any>('/api/users/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  /** Dashboard numbers plus the 3 newest orders of the signed-in customer. */
  async getAccountSummary() {
    return this.request<AccountSummary>('/api/users/me/summary');
  }

  /** All orders of the signed-in customer, newest first. */
  async getMyOrders() {
    return this.request<AccountOrder[]>('/api/users/me/orders');
  }

  async updatePreferences(prefs: { emailNotifications?: boolean; marketingEmails?: boolean }) {
    return this.request<any>('/api/users/me', { method: 'PATCH', body: JSON.stringify(prefs) });
  }

  async deleteAccount(password: string) {
    return this.request<{ deleted: boolean; keptOrders: number }>('/api/users/me', {
      method: 'DELETE',
      body: JSON.stringify({ password }),
    });
  }

  // Basket
  async getCart() {
    return this.request<{ items: CartLine[] }>('/api/cart');
  }

  async saveCart(items: CartLine[]) {
    return this.request<{ saved: number }>('/api/cart', { method: 'PUT', body: JSON.stringify({ items }) });
  }

  // Discount codes
  async checkDiscount(code: string, subtotal: number) {
    return this.request<Discount>('/api/discounts/check', { method: 'POST', body: JSON.stringify({ code, subtotal }) });
  }

  // Orders
  async placeOrder(data: {
    shipping: AddressInput;
    deliveryOption: 'standard' | 'express' | 'next-day';
    items: CartLine[];
    discountCode?: string;
    customerNotes?: string;
  }) {
    return this.request<{ id: string; orderNumber: string; total: number }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getOrder(orderNumber: string) {
    return this.request<OrderDetails>(`/api/orders/${encodeURIComponent(orderNumber)}`);
  }

  // Quotes
  async createQuote(items: CartLine[], notes?: string) {
    return this.request<{ quoteNumber: string; total: number; validUntil: string }>('/api/quotes', {
      method: 'POST',
      body: JSON.stringify({ items, notes }),
    });
  }

  async getQuotes() {
    return this.request<SavedQuote[]>('/api/quotes');
  }

  // Contact page and Business enquiries (saved to contact_messages; no sign-in needed)
  async sendContactMessage(data: {
    type?: 'GENERAL' | 'SUPPORT' | 'BUSINESS_ACCOUNT' | 'TRADE_PRICING' | 'RESELLER' | 'API_ACCESS' | 'CAREERS' | 'DESIGN';
    name: string;
    email: string;
    phone?: string;
    company?: string;
    subject?: string;
    message: string;
  }) {
    return this.request<{ id: string; received: boolean }>('/api/contact', { method: 'POST', body: JSON.stringify(data) });
  }

  // Addresses
  async getAddresses() {
    return this.request<Address[]>('/api/addresses');
  }

  async addAddress(address: AddressInput) {
    return this.request<Address>('/api/addresses', { method: 'POST', body: JSON.stringify(address) });
  }

  async setDefaultAddress(id: string) {
    return this.request<{ success: boolean }>(`/api/addresses/${id}/default`, { method: 'PATCH' });
  }

  async deleteAddress(id: string) {
    return this.request<{ success: boolean }>(`/api/addresses/${id}`, { method: 'DELETE' });
  }

  // Forgot password
  async forgotPassword(email: string) {
    return this.request<{ sent: boolean }>('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
  }

  async resetPassword(token: string, password: string) {
    return this.request<{ reset: boolean }>('/api/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) });
  }

  // Sign in with Google / GitHub: the browser goes to the API, which sends it to the provider and back.
  oauthUrl(provider: 'google' | 'github', next: string) {
    return `${this.baseUrl}/api/auth/oauth/${provider}?next=${encodeURIComponent(next)}`;
  }

  /** Keeps the tokens the API handed back after signing in with Google / GitHub. */
  acceptOAuthTokens(tokens: { accessToken: string; refreshToken: string }) {
    this.saveTokens(tokens);
  }

  async changePassword(currentPassword: string, newPassword: string) {
    return this.request<{ success: boolean }>('/api/users/me/password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  // Staff admin: orders
  async adminGetOrders(params: { status?: OrderStatus | ''; q?: string } = {}) {
    const search = new URLSearchParams();
    if (params.status) search.set('status', params.status);
    if (params.q?.trim()) search.set('q', params.q.trim());
    const query = search.toString();
    return this.request<AdminOrder[]>(`/api/admin/orders${query ? `?${query}` : ''}`);
  }

  async adminUpdateOrder(orderNumber: string, update: AdminOrderUpdate) {
    return this.request<{ orderNumber: string; status: OrderStatus; emailed: boolean }>(
      `/api/admin/orders/${encodeURIComponent(orderNumber)}`,
      { method: 'PATCH', body: JSON.stringify(update) }
    );
  }

  // Staff admin: promotions and discount codes
  async adminGetPromotions() {
    return this.request<{ subscribers: number; promotions: AdminPromotion[] }>('/api/admin/promotions');
  }

  async adminCreatePromotion(data: NewPromotion) {
    return this.request<{ id: string; code: string; sent: number; failed: number }>('/api/admin/promotions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async adminSetPromotionActive(id: string, active: boolean) {
    return this.request<unknown>(`/api/admin/promotions/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    });
  }

  // Generic request method for custom endpoints
  get<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  post<T>(endpoint: string, data?: any) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  put<T>(endpoint: string, data?: any) {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  delete<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// Export singleton instance
export const apiClient = new ApiClient(API_URL);

// Export class for testing
export default ApiClient;
