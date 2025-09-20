const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3001';

class ApiClient {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    
    // Dev auth header
    const devUserId = typeof window !== 'undefined' ? localStorage.getItem('devUserId') : null;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    
    if (devUserId) {
      headers['x-user-id'] = devUserId;
    }
    
    const response = await fetch(url, {
      ...options,
      headers,
    });
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }
    
    return response.json();
  }

  // Profiles
  async getMeProfile() {
    return this.request('/profiles/me');
  }

  async saveMeProfile(profile: any) {
    return this.request('/profiles/me', {
      method: 'POST',
      body: JSON.stringify(profile),
    });
  }

  // Offers
  async createOffer(offer: any) {
    return this.request('/offers', {
      method: 'POST',
      body: JSON.stringify(offer),
    });
  }

  async getMyOffer() {
    return this.request('/offers/me');
  }

  // Requests
  async createRequest(request: any) {
    return this.request('/requests', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async getMyRequests() {
    return this.request('/requests/me');
  }

  async getRequest(id: string) {
    return this.request(`/requests/${id}`);
  }

  // Matching
  async getMatchSuggestions(requestId: string) {
    return this.request('/match', {
      method: 'POST',
      body: JSON.stringify({ requestId }),
    });
  }

  // Invites
  async createInvite(invite: { requestId: string; proId: string }) {
    return this.request('/invites', {
      method: 'POST',
      body: JSON.stringify(invite),
    });
  }

  async getMyInvites() {
    return this.request('/invites/me');
  }

  async updateInvite(id: string, data: { status: string }) {
    return this.request(`/invites/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // Bookings
  async createBooking(booking: any) {
    return this.request('/bookings', {
      method: 'POST',
      body: JSON.stringify(booking),
    });
  }

  async getMyBookings() {
    return this.request('/bookings/me');
  }

  async getBooking(id: string) {
    return this.request(`/bookings/${id}`);
  }

  async bookingStartStop(id: string, action: 'start' | 'stop') {
    return this.request(`/bookings/${id}/time`, {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    });
  }

  async bookingComplete(id: string, data: any) {
    return this.request(`/bookings/${id}/complete`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // Reviews
  async createReview(review: any) {
    return this.request('/reviews', {
      method: 'POST',
      body: JSON.stringify(review),
    });
  }

  async getMyReviewsGiven() {
    try {
      return await this.request('/reviews/me/given');
    } catch {
      return [];
    }
  }

  async getMyReviewsReceived() {
    try {
      return await this.request('/reviews/me/received');
    } catch {
      return [];
    }
  }

  // Credits
  async getCreditsLedger(limit = 50) {
    return this.request(`/credits/ledger/me?limit=${limit}`);
  }

  async getCreditsSummary() {
    return this.request('/credits/summary/me');
  }

  // Notifications
  async getNotifications(limit = 20) {
    return this.request(`/notifications/me?limit=${limit}`);
  }

  async seenNotification(id: string) {
    return this.request(`/notifications/${id}/seen`, {
      method: 'PATCH',
    });
  }

  async seenAllNotifications() {
    return this.request('/notifications/me/seen-all', {
      method: 'PATCH',
    });
  }
}

export const api = new ApiClient();