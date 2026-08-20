import { Flight, Ticket, Customer, UserAccount } from '../types';

export interface DbStatusResponse {
  connected: boolean;
  databaseName?: string;
  counts?: {
    flights: number;
    tickets: number;
    customers: number;
    users: number;
  };
  error?: string;
}

const API_BASE = 'http://localhost:5000';

export async function getDbStatus(): Promise<DbStatusResponse> {
  try {
    const res = await fetch(`${API_BASE}/api/db-status`);
    if (!res.ok) throw new Error('API server unreachable');
    return await res.json();
  } catch (err: any) {
    return { connected: false, error: err.message || 'Server offline' };
  }
}

// Flights API
export async function fetchFlightsApi(): Promise<{ source: string; data: Flight[] } | null> {
  try {
    const res = await fetch(`${API_BASE}/api/flights`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function saveFlightApi(flight: Flight): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/flights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(flight),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function updateFlightApi(flightId: string, fields: Partial<Flight>): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/flights/${flightId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteFlightApi(flightId: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/flights/${flightId}`, { method: 'DELETE' });
    return res.ok;
  } catch {
    return false;
  }
}

// Tickets API
export async function fetchTicketsApi(): Promise<{ source: string; data: Ticket[] } | null> {
  try {
    const res = await fetch(`${API_BASE}/api/tickets`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function saveTicketApi(ticket: Ticket): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ticket),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function updateTicketApi(ticketId: string, fields: Partial<Ticket>): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/tickets/${ticketId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteTicketApi(ticketId: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/tickets/${ticketId}`, { method: 'DELETE' });
    return res.ok;
  } catch {
    return false;
  }
}

// Customers API
export async function fetchCustomersApi(): Promise<{ source: string; data: Customer[] } | null> {
  try {
    const res = await fetch(`${API_BASE}/api/customers`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function saveCustomerApi(customer: Customer): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customer),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function updateCustomerApi(customerId: string, fields: Partial<Customer>): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/customers/${customerId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteCustomerApi(customerId: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/customers/${customerId}`, { method: 'DELETE' });
    return res.ok;
  } catch {
    return false;
  }
}

// Users API
export async function fetchUsersApi(): Promise<{ source: string; data: UserAccount[] } | null> {
  try {
    const res = await fetch(`${API_BASE}/api/users`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function saveUserApi(user: UserAccount): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function updateUserApi(userId: string, fields: Partial<UserAccount>): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/users/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteUserApi(userId: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/users/${userId}`, { method: 'DELETE' });
    return res.ok;
  } catch {
    return false;
  }
}

export async function registerUserApi(user: UserAccount): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error };
    return { success: true, message: data.message };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function loginUserApi(username: string, password?: string): Promise<{ success: boolean; user?: UserAccount; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error };
    return { success: true, user: data.user };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function resetPasswordApi(usernameOrEmail: string, newPassword: string): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/users/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error };
    return { success: true, message: data.message };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
