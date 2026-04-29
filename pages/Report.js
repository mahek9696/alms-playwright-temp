import { BaseAPI } from './BaseAPI.js';

export class ReportAPI extends BaseAPI {
  constructor(apiContext, token) {
    super(apiContext, token);
  }

  async getAssetReportList(category = '', status = '', startDate = '', endDate = '') {
    const params = new URLSearchParams({
      category,
      status,
      startDate,
      endDate
    });
    const res = await this._makeRequest('GET', `/api/admin/Assetreportlist?${params.toString()}`);
    await this._validateResponse(res, 200);
    return res;
  }

  async getAssetReportExcel(category = '', status = '', startDate = '', endDate = '') {
    const params = new URLSearchParams({
      category,
      status,
      startDate,
      endDate
    });
    const res = await this._makeRequest('GET', `/api/admin/Assetreportlist/excel?${params.toString()}`);
    await this._validateResponse(res, [200, 201]);
    return res;
  }

  async getAssetReportPDF(category = '', status = '', startDate = '', endDate = '') {
    const params = new URLSearchParams({
      category,
      status,
      startDate,
      endDate
    });
    const res = await this._makeRequest('GET', `/api/admin/Assetreportlist/pdf?${params.toString()}`);
    await this._validateResponse(res, [200, 201]);
    return res;
  }
}
