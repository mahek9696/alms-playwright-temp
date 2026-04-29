import { BaseAPI } from './BaseAPI.js';

export class CategoryAPI extends BaseAPI {
  constructor(apiContext, token) {
    super(apiContext, token);
  }

  async createCategory(payload) {
    const res = await this._makeRequest('POST', '/api/admin/createcategory', { data: payload });
    await this._validateResponse(res, [200, 201]);
    return res;
  }

  async getCategory(id) {
    const res = await this._makeRequest('GET', `/api/admin/getcategory/${id}`);
    await this._validateResponse(res, 200);
    return res;
  }

  async getAllCategories(search = '', pageNo = 1, pageSize = 15, sortOrder = 'asc') {
    const params = new URLSearchParams({
      search,
      pageNo,
      pageSize,
      sortOrder
    });
    const res = await this._makeRequest('GET', `/api/admin/getallcategory?${params.toString()}`);
    await this._validateResponse(res, 200);
    return res;
  }

  async updateCategory(id, payload) {
    const res = await this._makeRequest('PUT', `/api/admin/updatecategory/${id}`, { data: payload });
    await this._validateResponse(res, [200, 201]);
    return res;
  }

  async deleteCategory(id) {
    const res = await this._makeRequest('DELETE', `/api/admin/deletecategory/${id}`);
    await this._validateResponse(res, [200, 204]);
    return res;
  }

  async getCategoryProperties(categoryId) {
    const res = await this._makeRequest('GET', `/api/admin/category/getproperty/${categoryId}`);
    await this._validateResponse(res, 200);
    return res;
  }
}
