/**
 * Creem API Client
 * Handles authentication and API requests to Creem.io
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import type { CreemConfig } from './types.js';

export class CreemClient {
  private client: AxiosInstance;
  private apiKey: string;
  private baseURL: string;

  constructor(config: CreemConfig) {
    this.apiKey = config.apiKey;
    this.baseURL = config.testMode 
      ? 'https://test-api.creem.io'
      : 'https://api.creem.io';

    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
      },
    });

    // Add response interceptor for better error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response) {
          const status = error.response.status;
          const message = (error.response.data as any)?.message || error.message;
          
          throw new Error(
            `Creem API Error (${status}): ${message}`
          );
        }
        throw error;
      }
    );
  }

  /**
   * Make a GET request to the Creem API
   */
  async get<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const response = await this.client.get<T>(endpoint, { params });
    return response.data;
  }

  /**
   * Make a POST request to the Creem API
   */
  async post<T>(endpoint: string, data?: any): Promise<T> {
    const response = await this.client.post<T>(endpoint, data);
    return response.data;
  }

  /**
   * Make a DELETE request to the Creem API
   */
  async delete<T>(endpoint: string): Promise<T> {
    const response = await this.client.delete<T>(endpoint);
    return response.data;
  }

  /**
   * Get the base URL being used
   */
  getBaseURL(): string {
    return this.baseURL;
  }

  /**
   * Check if test mode is enabled
   */
  isTestMode(): boolean {
    return this.baseURL.includes('test-api');
  }
}

