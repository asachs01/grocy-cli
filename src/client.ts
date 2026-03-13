import { GrocyConfig } from './config.js';

export class GrocyClient {
  private baseUrl: string;
  private apiKey: string;
  private maxRetries = 3;
  private retryDelay = 1000; // ms

  constructor(config: GrocyConfig) {
    this.baseUrl = config.url;
    this.apiKey = config.apiKey;
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private async fetchWithRetry(
    url: string,
    options: RequestInit,
    retries = 0
  ): Promise<Response> {
    try {
      const response = await fetch(url, options);

      // Retry on 5xx errors or network errors
      if (response.status >= 500 && retries < this.maxRetries) {
        await this.sleep(this.retryDelay * Math.pow(2, retries));
        return this.fetchWithRetry(url, options, retries + 1);
      }

      return response;
    } catch (error) {
      if (retries < this.maxRetries) {
        await this.sleep(this.retryDelay * Math.pow(2, retries));
        return this.fetchWithRetry(url, options, retries + 1);
      }
      throw error;
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await this.fetchWithRetry(url, {
      method: 'GET',
      headers: {
        'GROCY-API-KEY': this.apiKey,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`GET ${endpoint} failed (${response.status}): ${errorText}`);
    }

    return response.json() as Promise<T>;
  }

  async post<T>(endpoint: string, body?: any): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await this.fetchWithRetry(url, {
      method: 'POST',
      headers: {
        'GROCY-API-KEY': this.apiKey,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`POST ${endpoint} failed (${response.status}): ${errorText}`);
    }

    // Handle empty responses
    const text = await response.text();
    return text ? JSON.parse(text) : {} as T;
  }

  async delete<T>(endpoint: string): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await this.fetchWithRetry(url, {
      method: 'DELETE',
      headers: {
        'GROCY-API-KEY': this.apiKey,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`DELETE ${endpoint} failed (${response.status}): ${errorText}`);
    }

    // Handle empty responses
    const text = await response.text();
    return text ? JSON.parse(text) : {} as T;
  }
}
