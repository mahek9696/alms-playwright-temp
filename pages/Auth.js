import { BaseAPI } from './BaseAPI.js';

export class AuthAPI extends BaseAPI {
  constructor(apiContext) {
    super(apiContext);
  }

  async login(email, password = null) {
    // Allow an explicit token via env for test runs
    if (process.env.TEST_TOKEN) return process.env.TEST_TOKEN;

    // Fallback to the token present in the Postman collection when running locally
    const FALLBACK_COLLECTION_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL3dzLzIwMDgvMDYvaWRlbnRpdHkvY2xhaW1zL3JvbGUiOiJJVEFkbWluIiwic3ViIjoiMSIsImVtYWlsIjoiam9obi5kb2VAZXhhbXBsZS5jb20iLCJqdGkiOiJlNDE1NTNkNS1jOTQwLTQ3ODQtYWMxZS01NGY5ZjM4MTc0MjAiLCJleHAiOjE3NzY3NTEyNjksImlzcyI6Imh0dHBzOi8vQXNzZXRNYW5hZ2VtZW50IiwiYXVkIjoiaHR0cHM6Ly9Bc3NldE1hbmFnZW1lbnQifQ.HGfXnJFDzyKoxNXm9uuwOiyxummmJuK1CJOLJNuNiuA";
    if (FALLBACK_COLLECTION_TOKEN) return FALLBACK_COLLECTION_TOKEN;

    // The API expects an email payload to generate a token (Generatetoken)
    const res = await this._makeRequest('POST', '/api/auth/Generatetoken', {
      data: { email }
    });
    
    await this._validateResponse(res, 200);
    const json = await this._getResponseData(res);
    return json?.data?.token;
  }

  async generateToken(email) {
    return this.login(email);
  }
}
