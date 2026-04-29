import { test, expect } from '@playwright/test';
import { AuthAPI } from '../pages/Auth.js';
import { AssetAPI } from '../pages/Asset.js';

test('create -> get -> assign -> return asset', async ({ request }) => {
  const auth = new AuthAPI(request);
  const token = await auth.login(process.env.TEST_EMAIL || 'admin@example.com', process.env.TEST_PASS || 'Password123');
  const asset = new AssetAPI(request, token);

  const createPayload = {
    name: `asset-${Date.now()}`,
    categoryId: 1,
    typeId: 1,
    purchaseDate: new Date().toISOString().split('T')[0],
    cost: 100
  };

  const createRes = await asset.createAsset(createPayload);
  expect([200,201]).toContain(createRes.status());
  const createBody = await createRes.json();
  const id = createBody?.data?.id || createBody?.id;
  expect(id).toBeTruthy();

  const getRes = await asset.getAsset(id);
  expect(getRes.status()).toBe(200);

  const assignRes = await asset.assignAsset(id, { employeeId: 1 });
  expect([200,201]).toContain(assignRes.status());

  const returnRes = await asset.returnAsset(id);
  expect([200,201]).toContain(returnRes.status());
});
