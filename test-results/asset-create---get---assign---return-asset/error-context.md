# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: asset.spec.js >> create -> get -> assign -> return asset
- Location: tests\asset.spec.js:5:1

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected value: 401
Received array: [200, 201]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { AuthAPI } from '../pages/Auth.js';
  3  | import { AssetAPI } from '../pages/Asset.js';
  4  | 
  5  | test('create -> get -> assign -> return asset', async ({ request }) => {
  6  |   const auth = new AuthAPI(request);
  7  |   const token = await auth.login(process.env.TEST_EMAIL || 'admin@example.com', process.env.TEST_PASS || 'Password123');
  8  |   const asset = new AssetAPI(request, token);
  9  | 
  10 |   const createPayload = {
  11 |     name: `asset-${Date.now()}`,
  12 |     categoryId: 1,
  13 |     typeId: 1,
  14 |     purchaseDate: new Date().toISOString().split('T')[0],
  15 |     cost: 100
  16 |   };
  17 | 
  18 |   const createRes = await asset.createAsset(createPayload);
> 19 |   expect([200,201]).toContain(createRes.status());
     |                     ^ Error: expect(received).toContain(expected) // indexOf
  20 |   const createBody = await createRes.json();
  21 |   const id = createBody?.data?.id || createBody?.id;
  22 |   expect(id).toBeTruthy();
  23 | 
  24 |   const getRes = await asset.getAsset(id);
  25 |   expect(getRes.status()).toBe(200);
  26 | 
  27 |   const assignRes = await asset.assignAsset(id, { employeeId: 1 });
  28 |   expect([200,201]).toContain(assignRes.status());
  29 | 
  30 |   const returnRes = await asset.returnAsset(id);
  31 |   expect([200,201]).toContain(returnRes.status());
  32 | });
  33 | 
```