import { test, expect } from '@playwright/test';
import { AuthAPI } from '../pages/Auth.js';
import { ReportAPI } from '../pages/Report.js';
import testDataManager from '../util/testDataManager.js';

test.describe('Report Generation Tests', () => {
  let auth;
  let report;
  let token;
  let testData;

  test.beforeAll(async ({ request }) => {
    testData = testDataManager.getData('report');
    auth = new AuthAPI(request);
    token = await auth.login('john.doe@example.com');
  });

  test.beforeEach(async ({ request }) => {
    report = new ReportAPI(request, token);
  });

  test.describe('Asset Report List', () => {
    test('positive: get asset report list without filters', async () => {
      const res = await report.getAssetReportList('', '', '', '');
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toBeTruthy();
    });

    test('positive: get asset report list with filters', async () => {
      const reportData = testData.assetReportList.withFilters;
      const res = await report.getAssetReportList(
        reportData.category,
        reportData.status,
        reportData.startDate,
        reportData.endDate
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toBeTruthy();
    });

    test('positive: get asset report list with category filter', async () => {
      const res = await report.getAssetReportList('57', '', '', '');
      expect(res.status()).toBe(200);
    });

    test('positive: get asset report list with status filter', async () => {
      const res = await report.getAssetReportList('', '1', '', '');
      expect(res.status()).toBe(200);
    });

    test('positive: get asset report list with date range', async () => {
      const res = await report.getAssetReportList('', '', '04-04-2024', '04-10-2026');
      expect(res.status()).toBe(200);
    });
  });

  test.describe('Asset Report Excel Export', () => {
    test('positive: export asset report to excel', async () => {
      const res = await report.getAssetReportExcel('', '', '', '');
      expect([200, 201]).toContain(res.status());
      const contentType = res.headers()['content-type'];
      expect(contentType).toContain('spreadsheet');
    });

    test('positive: export asset report to excel with filters', async () => {
      const reportData = testData.assetReportList.withFilters;
      const res = await report.getAssetReportExcel(
        reportData.category,
        reportData.status,
        reportData.startDate,
        reportData.endDate
      );
      expect([200, 201]).toContain(res.status());
    });

    test('positive: exported excel has valid content-disposition', async () => {
      const res = await report.getAssetReportExcel('', '', '', '');
      expect([200, 201]).toContain(res.status());
      const disposition = res.headers()['content-disposition'];
      expect(disposition).toContain('attachment');
    });
  });

  test.describe('Asset Report PDF Export', () => {
    test('positive: export asset report to pdf', async () => {
      const res = await report.getAssetReportPDF('', '', '', '');
      expect([200, 201]).toContain(res.status());
      const contentType = res.headers()['content-type'];
      expect(contentType).toContain('pdf');
    });

    test('positive: export asset report to pdf with filters', async () => {
      const reportData = testData.assetReportList.withFilters;
      const res = await report.getAssetReportPDF(
        reportData.category,
        reportData.status,
        reportData.startDate,
        reportData.endDate
      );
      expect([200, 201]).toContain(res.status());
    });

    test('positive: exported pdf has valid content-disposition', async () => {
      const res = await report.getAssetReportPDF('', '', '', '');
      expect([200, 201]).toContain(res.status());
      const disposition = res.headers()['content-disposition'];
      expect(disposition).toContain('attachment');
    });

    test('positive: pdf export with category filter', async () => {
      const res = await report.getAssetReportPDF('57', '', '04-04-2024', '04-10-2026');
      expect([200, 201]).toContain(res.status());
    });
  });

  test.describe('Report Export Formats', () => {
    test('positive: json format response is valid', async () => {
      const res = await report.getAssetReportList('', '', '', '');
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toBeTruthy();
    });

    test('positive: all export formats accessible', async () => {
      const listRes = await report.getAssetReportList('', '', '', '');
      const excelRes = await report.getAssetReportExcel('', '', '', '');
      const pdfRes = await report.getAssetReportPDF('', '', '', '');

      expect(listRes.status()).toBe(200);
      expect([200, 201]).toContain(excelRes.status());
      expect([200, 201]).toContain(pdfRes.status());
    });
  });
});
