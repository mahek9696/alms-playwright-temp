import { BaseAPI } from './BaseAPI.js';

export class AssetAPI extends BaseAPI {
  constructor(apiContext, token) {
    super(apiContext, token);
  }

  async createAsset(payload) {
    const res = await this._makeRequest('POST', '/api/admin/createasset', { data: payload });
    await this._validateResponse(res, [200, 201]);
    return res;
  }

  async getAsset(id) {
    const res = await this._makeRequest('GET', `/api/admin/getasset/${id}`);
    await this._validateResponse(res, 200);
    return res;
  }

  async getAssetsByDashboard(pageNo = 1, pageSize = 15, search = '') {
    const params = new URLSearchParams({
      pageNo,
      pageSize,
      search
    });
    const res = await this._makeRequest('GET', `/api/admin/getassets/dashboard?${params.toString()}`);
    await this._validateResponse(res, 200);
    return res;
  }

  async updateAsset(id, payload) {
    const res = await this._makeRequest('PUT', `/api/admin/update/${id}`, { data: payload });
    await this._validateResponse(res, [200, 201]);
    return res;
  }

  async assignAsset(id, payload) {
    const res = await this._makeRequest('POST', `/api/admin/assign/${id}`, { data: payload });
    await this._validateResponse(res, [200, 201]);
    return res;
  }

  async returnAsset(id) {
    const res = await this._makeRequest('POST', `/api/admin/returnasset/${id}`, { data: {} });
    await this._validateResponse(res, [200, 201]);
    return res;
  }

  async deleteAsset(id) {
    const res = await this._makeRequest('DELETE', `/api/admin/asset/${id}`);
    await this._validateResponse(res, [200, 204]);
    return res;
  }
}
