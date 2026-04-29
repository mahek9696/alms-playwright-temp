import { test, expect } from '@playwright/test';
import { AuthAPI } from '../pages/Auth.js';
import { AssetAPI } from '../pages/Asset.js';
import { CategoryAPI } from '../pages/Category.js';
import { MasterAPI } from '../pages/Master.js';
import { ReportAPI } from '../pages/Report.js';
import testDataManager from '../util/testDataManager.js';

test.describe('Integration Tests - Cross Module Workflows', () => {
  let auth;
  let asset;
  let category;
  let master;
  let report;
  let token;
  let testDataAsset;
  let testDataCategory;
  let testDataReport;

  test.beforeAll(async ({ request }) => {
    testDataAsset = testDataManager.getData('asset');
    testDataCategory = testDataManager.getData('category');
    testDataReport = testDataManager.getData('report');
    
    auth = new AuthAPI(request);
    token = await auth.login('john.doe@example.com');
  });

  test.beforeEach(async ({ request }) => {
    asset = new AssetAPI(request, token);
    category = new CategoryAPI(request, token);
    master = new MasterAPI(request);
    report = new ReportAPI(request, token);
  });

  test.describe('Complete Asset Workflow with Category', () => {
    test('positive: create category, then create asset in category, then manage asset', async () => {
      // Step 1: Create a category
      const categoryPayload = {
        ...testDataCategory.createCategory.positive,
        categoryName: testDataManager.generateCategoryName()
      };
      const categoryRes = await category.createCategory(categoryPayload);
      expect([200, 201]).toContain(categoryRes.status());
      const categoryBody = await categoryRes.json();
      const categoryId = categoryBody?.data?.id || categoryBody?.id;
      expect(categoryId).toBeTruthy();

      // Step 2: Get category properties
      const propsRes = await category.getCategoryProperties(categoryId);
      expect(propsRes.status()).toBe(200);

      // Step 3: Create asset using the category
      const assetPayload = {
        ...testDataAsset.createAsset.positive,
        categoryId,
        assetName: testDataManager.generateAssetName(),
        serialNumber: testDataManager.generateSerialNumber()
      };
      const assetRes = await asset.createAsset(assetPayload);
      expect([200, 201]).toContain(assetRes.status());
      const assetBody = await assetRes.json();
      const assetId = assetBody?.data?.id || assetBody?.id;
      expect(assetId).toBeTruthy();

      // Step 4: Retrieve the asset
      const getAssetRes = await asset.getAsset(assetId);
      expect(getAssetRes.status()).toBe(200);

      // Step 5: Assign the asset
      const assignRes = await asset.assignAsset(assetId, testDataAsset.assignAsset.positive);
      expect([200, 201]).toContain(assignRes.status());

      // Step 6: Return the asset
      const returnRes = await asset.returnAsset(assetId);
      expect([200, 201]).toContain(returnRes.status());

      // Step 7: Delete the category
      const deleteRes = await category.deleteCategory(categoryId);
      expect([200, 204]).toContain(deleteRes.status());
    });
  });

  test.describe('Multi-Asset Report Generation', () => {
    test('positive: create multiple assets and generate reports', async () => {
      // Create multiple assets
      const assets = [];
      for (let i = 0; i < 3; i++) {
        const assetPayload = {
          ...testDataAsset.createAsset.positive,
          assetName: testDataManager.generateAssetName(),
          serialNumber: testDataManager.generateSerialNumber()
        };
        const createRes = await asset.createAsset(assetPayload);
        expect([200, 201]).toContain(createRes.status());
        const body = await createRes.json();
        const assetId = body?.data?.id || body?.id;
        if (assetId) assets.push(assetId);
      }

      expect(assets.length).toBeGreaterThan(0);

      // Generate reports
      const listRes = await report.getAssetReportList('', '', '', '');
      expect(listRes.status()).toBe(200);

      const excelRes = await report.getAssetReportExcel('', '', '', '');
      expect([200, 201]).toContain(excelRes.status());

      const pdfRes = await report.getAssetReportPDF('', '', '', '');
      expect([200, 201]).toContain(pdfRes.status());
    });
  });

  test.describe('Master Data Dependency Verification', () => {
    test('positive: verify master data required for asset creation', async () => {
      // Get all master data
      const statusRes = await master.getStatus();
      const usersRes = await master.getUsers();
      const dataTypesRes = await master.getDataTypes();
      const resourceTypesRes = await master.getResourceTypes();

      expect(statusRes.status()).toBe(200);
      expect(usersRes.status()).toBe(200);
      expect(dataTypesRes.status()).toBe(200);
      expect(resourceTypesRes.status()).toBe(200);

      const statusBody = await statusRes.json();
      const usersBody = await usersRes.json();
      const dataTypesBody = await dataTypesRes.json();
      const resourceTypesBody = await resourceTypesRes.json();

      // Verify data exists
      expect(statusBody?.data || statusBody).toBeTruthy();
      expect(usersBody?.data || usersBody).toBeTruthy();
      expect(dataTypesBody?.data || dataTypesBody).toBeTruthy();
      expect(resourceTypesBody?.data || resourceTypesBody).toBeTruthy();

      // Create asset using master data IDs
      const assetPayload = {
        ...testDataAsset.createAsset.positive,
        assetName: testDataManager.generateAssetName(),
        serialNumber: testDataManager.generateSerialNumber()
      };

      const createRes = await asset.createAsset(assetPayload);
      expect([200, 201]).toContain(createRes.status());
    });
  });

  test.describe('Dashboard Pagination and Filtering', () => {
    test('positive: test asset dashboard with various filters', async () => {
      // Create some assets first
      for (let i = 0; i < 2; i++) {
        const assetPayload = {
          ...testDataAsset.createAsset.positive,
          assetName: testDataManager.generateAssetName(),
          serialNumber: testDataManager.generateSerialNumber()
        };
        await asset.createAsset(assetPayload);
      }

      // Test pagination
      const page1 = await asset.getAssetsByDashboard(1, 10);
      expect(page1.status()).toBe(200);

      const page2 = await asset.getAssetsByDashboard(2, 10);
      expect(page2.status()).toBe(200);

      // Test search
      const search1 = await asset.getAssetsByDashboard(1, 15, 'laptop');
      expect(search1.status()).toBe(200);

      const search2 = await asset.getAssetsByDashboard(1, 15, 'test');
      expect(search2.status()).toBe(200);

      // Test different page sizes
      const smallPage = await asset.getAssetsByDashboard(1, 5);
      expect(smallPage.status()).toBe(200);

      const largePage = await asset.getAssetsByDashboard(1, 50);
      expect(largePage.status()).toBe(200);
    });
  });

  test.describe('Error Handling and Edge Cases', () => {
    test('positive: handle invalid asset ID gracefully', async () => {
      const res = await asset.getAsset('invalid-id-99999');
      expect([400, 404, 500]).toContain(res.status());
    });

    test('positive: handle invalid category ID gracefully', async () => {
      const res = await category.getCategory('invalid-id-99999');
      expect([400, 404, 500]).toContain(res.status());
    });
  });

  test.describe('Concurrent Operations', () => {
    test('positive: create multiple assets concurrently', async () => {
      const payloads = Array.from({ length: 3 }, () => ({
        ...testDataAsset.createAsset.positive,
        assetName: testDataManager.generateAssetName(),
        serialNumber: testDataManager.generateSerialNumber()
      }));

      const results = await Promise.all(
        payloads.map(payload => asset.createAsset(payload))
      );

      results.forEach(res => {
        expect([200, 201]).toContain(res.status());
      });
    });

    test('positive: create multiple categories concurrently', async () => {
      const payloads = Array.from({ length: 3 }, () => ({
        ...testDataCategory.createCategory.positive,
        categoryName: testDataManager.generateCategoryName()
      }));

      const results = await Promise.all(
        payloads.map(payload => category.createCategory(payload))
      );

      results.forEach(res => {
        expect([200, 201]).toContain(res.status());
      });
    });
  });
});
