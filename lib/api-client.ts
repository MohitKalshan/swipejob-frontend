const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  private async getAuthToken(): Promise<string | null> {
    // This will be called from components that have access to Clerk
    // The token will be passed in from the component
    return null;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}, authToken?: string): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add authorization header if token is provided
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await fetch(url, {
      headers,
      ...options,
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `API Error: ${response.status}`;
      
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.message || errorMessage;
      } catch {
        // Use default error message if response is not JSON
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  }

  // User endpoints
  async getUserProfile(authToken?: string) {
    return this.request('/users/profile', {}, authToken);
  }

  async createUserProfile(data: any, authToken?: string) {
    return this.request('/users/profile', {
      method: 'POST',
      body: JSON.stringify(data),
    }, authToken);
  }

  async updateUserProfile(data: any, authToken?: string) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }, authToken);
  }

  async getUserStats(authToken?: string) {
    return this.request('/users/stats', {}, authToken);
  }

  // Company endpoints
  async getCompanies(authToken?: string) {
    return this.request('/companies', {}, authToken);
  }

  async getCompany(id: string, authToken?: string) {
    return this.request(`/companies/${id}`, {}, authToken);
  }

  async createCompany(data: any, authToken?: string) {
    return this.request('/companies', {
      method: 'POST',
      body: JSON.stringify(data),
    }, authToken);
  }

  async updateCompany(id: string, data: any, authToken?: string) {
    return this.request(`/companies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }, authToken);
  }

  // Job endpoints
  async getJobs(filters?: any, authToken?: string) {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            params.append(key, value.join(','));
          } else {
            params.append(key, String(value));
          }
        }
      });
    }
    return this.request(`/jobs?${params}`, {}, authToken);
  }

  async getJob(id: string, authToken?: string) {
    return this.request(`/jobs/${id}`, {}, authToken);
  }

  async createJob(data: any, authToken?: string) {
    return this.request('/jobs', {
      method: 'POST',
      body: JSON.stringify(data),
    }, authToken);
  }

  // Swipe endpoints
  async createSwipe(data: any, authToken?: string) {
    return this.request('/swipes', {
      method: 'POST',
      body: JSON.stringify(data),
    }, authToken);
  }

  async getSwipeHistory(authToken?: string) {
    return this.request('/swipes/history', {}, authToken);
  }

  async getApplicants(authToken?: string) {
    return this.request('/swipes/applicants', {}, authToken);
  }

  async updateApplicationStatus(swipeId: string, statusData: any, authToken?: string) {
    return this.request(`/swipes/${swipeId}/status`, {
      method: 'PUT',
      body: JSON.stringify(statusData),
    }, authToken);
  }

  async getApplicationStatus(authToken?: string) {
    return this.request('/swipes/status', {}, authToken);
  }

  // Match endpoints
  async getMatches(authToken?: string) {
    return this.request('/matches', {}, authToken);
  }

  async viewMatch(matchId: string, authToken?: string) {
    return this.request(`/matches/${matchId}/view`, {
      method: 'PUT',
    }, authToken);
  }

  // Chat endpoints
  async getChat(matchId: string, authToken?: string) {
    return this.request(`/chats/${matchId}`, {}, authToken);
  }

  async sendMessage(matchId: string, message: any, authToken?: string) {
    return this.request(`/chats/${matchId}/messages`, {
      method: 'POST',
      body: JSON.stringify(message),
    }, authToken);
  }
}

export const apiClient = new ApiClient();
