import { BaseAPI } from './BaseAPI.js';

export class MasterAPI extends BaseAPI {
  constructor(apiContext, token = null) {
    super(apiContext, token);
  }

  async getStatus() {
    const res = await this._makeRequest('GET', '/api/master/getstatus');
    await this._validateResponse(res, 200);
    return res;
  }

  async getUsers() {
    const res = await this._makeRequest('GET', '/api/master/getUser');
    await this._validateResponse(res, 200);
    return res;
  }

  async getRoles() {
    const res = await this._makeRequest('GET', '/api/master/getRole');
    await this._validateResponse(res, 200);
    return res;
  }

  async getDataTypes() {
    const res = await this._makeRequest('GET', '/api/master/getDataType');
    await this._validateResponse(res, 200);
    return res;
  }

  async getResourceTypes() {
    const res = await this._makeRequest('GET', '/api/master/getresourceType');
    await this._validateResponse(res, 200);
    return res;
  }
}
