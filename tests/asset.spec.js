import { test, expect } from '@playwright/test';
import { AuthAPI } from '../pages/Auth.js';
import { AssetAPI } from '../pages/Asset.js';
import testDataManager from '../util/testDataManager.js';

test.describe('Asset Management Tests', () => {
  let auth;
  let asset;
  let token;
  let testData;

  test.beforeAll(async ({ request }) => {
    testData = testDataManager.getData('asset');
    auth = new AuthAPI(request);
    token = await auth.login('john.doe@example.com');
  });

  test.beforeEach(async ({ request }) => {
    asset = new AssetAPI(request, token);
  });

  test.describe('Asset Creation', () => {
    test('positive: create asset with valid data', async () => {
      const payload = {
        ...testData.createAsset.positive,
        assetName: testDataManager.generateAssetName(),
        serialNumber: testDataManager.generateSerialNumber()
      };

      const createRes = await asset.createAsset(payload);
      expect([200, 201]).toContain(createRes.status());
      const createBody = await createRes.json();
      expect(createBody).toBeTruthy();
      expect(createBody?.data?.id || createBody?.id).toBeTruthy();
    });

    test('negative: create asset with missing name', async () => {
      const payload = testData.createAsset.negative.missingName;
      const createRes = await asset.createAsset(payload);
      expect([400, 422]).toContain(createRes.status());
    });

    test('negative: create asset with invalid cost', async () => {
      const payload = testData.createAsset.negative.invalidCost;
      const createRes = await asset.createAsset(payload);
      expect([400, 422]).toContain(createRes.status());
    });
  });

  test.describe('Asset Retrieval', () => {
    let assetId;

    test.beforeAll(async () => {
      // Create an asset for retrieval tests
      const payload = {
        ...testData.createAsset.positive,
        assetName: testDataManager.generateAssetName(),
        serialNumber: testDataManager.generateSerialNumber()
      };
      const createRes = await asset.createAsset(payload);
      const createBody = await createRes.json();
      assetId = createBody?.data?.id || createBody?.id;
    });

    test('positive: get asset by id', async () => {
      if (!assetId) test.skip();
      
      const getRes = await asset.getAsset(assetId);
      expect(getRes.status()).toBe(200);
      const body = await getRes.json();
      expect(body).toBeTruthy();
    });

    test('positive: get assets dashboard', async () => {
      const dashboardRes = await asset.getAssetsByDashboard(1, 15, '');
      expect(dashboardRes.status()).toBe(200);
      const body = await dashboardRes.json();
      expect(body).toBeTruthy();
    });

    test('positive: get assets dashboard with pagination', async () => {
      const dashboardRes = await asset.getAssetsByDashboard(2, 10, '');
      expect(dashboardRes.status()).toBe(200);
    });

    test('positive: get assets dashboard with search', async () => {
      const dashboardRes = await asset.getAssetsByDashboard(1, 15, 'laptop');
      expect(dashboardRes.status()).toBe(200);
    });
  });

  test.describe('Asset Update', () => {
    let assetId;

    test.beforeAll(async () => {
      // Create an asset for update tests
      const payload = {
        ...testData.createAsset.positive,
        assetName: testDataManager.generateAssetName(),
        serialNumber: testDataManager.generateSerialNumber()
      };
      const createRes = await asset.createAsset(payload);
      const createBody = await createRes.json();
      assetId = createBody?.data?.id || createBody?.id;
    });

    test('positive: update asset with valid data', async () => {
      if (!assetId) test.skip();
      
      const updateRes = await asset.updateAsset(assetId, testData.updateAsset.positive);
      expect([200, 201]).toContain(updateRes.status());
    });
  });

  test.describe('Asset Assignment and Return', () => {
    let assetId;

    test.beforeAll(async () => {
      // Create an asset for assignment tests
      const payload = {
        ...testData.createAsset.positive,
        assetName: testDataManager.generateAssetName(),
        serialNumber: testDataManager.generateSerialNumber()
      };
      const createRes = await asset.createAsset(payload);
      const createBody = await createRes.json();
      assetId = createBody?.data?.id || createBody?.id;
    });

    test('positive: assign asset to user', async () => {
      if (!assetId) test.skip();
      
      const assignRes = await asset.assignAsset(assetId, testData.assignAsset.positive);
      expect([200, 201]).toContain(assignRes.status());
    });

    test('negative: assign asset with missing userID', async () => {
      if (!assetId) test.skip();
      
      const assignRes = await asset.assignAsset(assetId, testData.assignAsset.negative.missingUserID);
      expect([400, 422]).toContain(assignRes.status());
    });

    test('negative: assign asset with invalid date', async () => {
      if (!assetId) test.skip();
      
      const assignRes = await asset.assignAsset(assetId, testData.assignAsset.negative.invalidDate);
      expect([400, 422]).toContain(assignRes.status());
    });

    test('positive: return asset', async () => {
      if (!assetId) test.skip();
      
      // First assign the asset
      await asset.assignAsset(assetId, testData.assignAsset.positive);
      
      // Then return it
      const returnRes = await asset.returnAsset(assetId);
      expect([200, 201]).toContain(returnRes.status());
    });
  });

  test.describe('Asset Workflow - Create, Get, Assign, Return', () => {
    test('positive: complete asset lifecycle', async () => {
      // Create asset
      const createPayload = {
        ...testData.createAsset.positive,
        assetName: testDataManager.generateAssetName(),
        serialNumber: testDataManager.generateSerialNumber()
      };
      const createRes = await asset.createAsset(createPayload);
      expect([200, 201]).toContain(createRes.status());
      const createBody = await createRes.json();
      const assetId = createBody?.data?.id || createBody?.id;
      expect(assetId).toBeTruthy();

      // Get asset
      const getRes = await asset.getAsset(assetId);
      expect(getRes.status()).toBe(200);

      // Assign asset
      const assignRes = await asset.assignAsset(assetId, testData.assignAsset.positive);
      expect([200, 201]).toContain(assignRes.status());

      // Return asset
      const returnRes = await asset.returnAsset(assetId);
      expect([200, 201]).toContain(returnRes.status());
    });
  });
});
