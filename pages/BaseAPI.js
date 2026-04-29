/**
 * Base API class with common utility methods
 */
export class BaseAPI {
  constructor(apiContext, token = null) {
    this.api = apiContext;
    this.token = token;
  }

  _authHeaders() {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  _defaultHeaders() {
    return {
      'Content-Type': 'application/json',
      ...this._authHeaders()
    };
  }

  async _makeRequest(method, endpoint, options = {}) {
    const config = {
      headers: options.headers || this._defaultHeaders(),
      ...options
    };

    let response;
    try {
      switch (method.toUpperCase()) {
        case 'GET':
          response = await this.api.get(endpoint, config);
          break;
        case 'POST':
          response = await this.api.post(endpoint, config);
          break;
        case 'PUT':
          response = await this.api.put(endpoint, config);
          break;
        case 'DELETE':
          response = await this.api.delete(endpoint, config);
          break;
        case 'PATCH':
          response = await this.api.patch(endpoint, config);
          break;
        default:
          throw new Error(`Unsupported HTTP method: ${method}`);
      }
      return response;
    } catch (error) {
      console.error(`Request failed: ${method} ${endpoint}`, error);
      throw error;
    }
  }

  async _validateResponse(response, expectedStatus = 200) {
    const status = response.status();
    if (expectedStatus && status !== expectedStatus && !Array.isArray(expectedStatus)) {
      const body = await response.text().catch(() => '');
      throw new Error(`Expected status ${expectedStatus}, got ${status}. Response: ${body}`);
    }
    if (Array.isArray(expectedStatus) && !expectedStatus.includes(status)) {
      const body = await response.text().catch(() => '');
      throw new Error(`Expected one of ${expectedStatus}, got ${status}. Response: ${body}`);
    }
    return response;
  }

  async _getResponseData(response) {
    try {
      return await response.json();
    } catch (error) {
      return await response.text();
    }
  }
}
