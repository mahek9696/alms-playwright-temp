# Quick Reference Guide

## Project Overview

This is a comprehensive Playwright test suite for the ALMS (Asset Management System) API with:
- ✅ **60+ test cases** covering all major features
- ✅ **Reusable components** (BaseAPI, testDataManager)
- ✅ **JSON-based test data** for easy maintenance
- ✅ **Integration tests** for cross-module workflows
- ✅ **Well-documented code** with inline examples

## File Guide

### Adding a New Test

1. **Create test data** (if needed):
   ```json
   // util/newFeatureData.json
   {
     "operation": {
       "positive": { /* valid payload */ },
       "negative": { /* invalid payload */ }
     }
   }
   ```

2. **Add API method** to appropriate page class:
   ```javascript
   // pages/FeatureAPI.js
   import { BaseAPI } from './BaseAPI.js';
   
   export class FeatureAPI extends BaseAPI {
     async createFeature(payload) {
       const res = await this._makeRequest('POST', '/api/feature', { data: payload });
       await this._validateResponse(res, [200, 201]);
       return res;
     }
   }
   ```

3. **Write tests**:
   ```javascript
   // tests/feature.spec.js
   import { test, expect } from '@playwright/test';
   import { FeatureAPI } from '../pages/FeatureAPI.js';
   import testDataManager from '../util/testDataManager.js';

   test.describe('Feature Tests', () => {
     let feature;
     let testData;

     test.beforeAll(async ({ request }) => {
       testData = testDataManager.getData('newFeature');
       feature = new FeatureAPI(request);
     });

     test('positive: create feature', async () => {
       const res = await feature.createFeature(testData.operation.positive);
       expect([200, 201]).toContain(res.status());
     });
   });
   ```

### Understanding Test Data Files

```javascript
// Load test data
import testDataManager from '../util/testDataManager.js';
const data = testDataManager.getData('asset');

// Access nested data
data.createAsset.positive     // Valid payload
data.createAsset.negative     // Invalid payloads

// Generate unique values
testDataManager.generateAssetName()    // Unique name
testDataManager.generateSerialNumber() // Unique serial
testDataManager.generateCategoryName() // Unique category
```

### Making API Requests

```javascript
// All classes extending BaseAPI support:
const res = await this._makeRequest('GET', '/api/endpoint', {
  data: { key: 'value' }
});

// Or specific method wrappers:
const res = await this.getAsset(id);
const res = await this.createCategory(payload);

// Response validation (automatic in wrapped methods)
await this._validateResponse(res, 200);      // Expect specific status
await this._validateResponse(res, [200, 201]); // Expect one of statuses
```

### Authentication Flow

```javascript
// In test setup
test.beforeAll(async ({ request }) => {
  const auth = new AuthAPI(request);
  const token = await auth.login('admin@example.com');
  
  // Pass token to other API classes
  const asset = new AssetAPI(request, token);
});
```

## Test Patterns

### Pattern 1: Basic CRUD Test
```javascript
test('positive: create, read, update, delete', async () => {
  // Create
  const createRes = await asset.createAsset(payload);
  const id = (await createRes.json()).data.id;
  
  // Read
  const getRes = await asset.getAsset(id);
  expect(getRes.status()).toBe(200);
  
  // Update
  const updateRes = await asset.updateAsset(id, updatedPayload);
  expect([200, 201]).toContain(updateRes.status());
  
  // Delete
  const deleteRes = await asset.deleteAsset(id);
  expect([200, 204]).toContain(deleteRes.status());
});
```

### Pattern 2: Negative Test
```javascript
test('negative: invalid input validation', async () => {
  const payload = testData.negative.missingField;
  const res = await asset.createAsset(payload);
  expect([400, 422]).toContain(res.status()); // Expect error
});
```

### Pattern 3: Workflow Test
```javascript
test('positive: complex workflow', async () => {
  // Step 1: Setup
  const category = await createCategory();
  
  // Step 2: Main operation
  const asset = await createAssetInCategory(category.id);
  
  // Step 3: Related operation
  await assignAsset(asset.id);
  
  // Step 4: Verification
  const final = await getAsset(asset.id);
  expect(final.assignedTo).toBeTruthy();
});
```

### Pattern 4: Data-Driven Test
```javascript
test('positive: use test data', async () => {
  const payload = {
    ...testData.createAsset.positive,
    assetName: testDataManager.generateAssetName() // Unique value
  };
  
  const res = await asset.createAsset(payload);
  expect([200, 201]).toContain(res.status());
});
```

## Running Tests

```bash
# All tests
npx playwright test

# Specific file
npx playwright test tests/asset.spec.js

# Specific test by name
npx playwright test -g "create asset"

# Debug mode (interactive)
npx playwright test --debug

# HTML report
npx playwright test --reporter=html
npx npx playwright show-report

# Headed mode (see browser)
npx playwright test --headed

# Single worker (no parallelization)
npx playwright test --workers=1

# List all tests without running
npx playwright test --list
```

## Common Issues & Solutions

### Issue: 401 Unauthorized
**Solution**: Update token or set TEST_TOKEN env var
```bash
export TEST_TOKEN=your-jwt-token
npm run test
```

### Issue: Tests fail with connection errors
**Solution**: Verify base URL in playwright.config.js
```javascript
use: {
  baseURL: 'http://localhost:5109',
  // or correct server address
}
```

### Issue: Test times out
**Solution**: Increase timeout in playwright.config.js
```javascript
webServer: {
  timeout: 30000, // 30 seconds
}
```

### Issue: Flaky tests
**Solution**: Add proper waits and retries
```javascript
// Playwright automatically retries assertions
expect(res.status()).toBe(200); // Retries up to timeout
```

## Best Practices Checklist

- [ ] Use JSON test data files, not hardcoded values
- [ ] Generate unique values with testDataManager
- [ ] Extend BaseAPI for new API classes
- [ ] Use descriptive test names
- [ ] Add both positive and negative tests
- [ ] Validate response status codes first
- [ ] Use test.describe() for organization
- [ ] Implement proper beforeAll/beforeEach setup
- [ ] Handle errors gracefully
- [ ] Keep tests independent (no test order dependency)

## Useful Commands

```bash
# Install dependencies
npm install

# Run tests in watch mode (requires config)
npm run test:watch

# Generate test report
npm run test:report

# Clean up test results
rm -rf test-results/
rm -rf playwright-report/

# List available tests
npx playwright test --list

# Run with specific browser
npx playwright test --project=chromium

# Run in all browsers
npx playwright test --project=chromium --project=firefox
```

## File Size Reference

- **testDataManager.js**: ~120 lines - Data loader utility
- **BaseAPI.js**: ~60 lines - Common API functionality
- **Auth.js**: ~30 lines - Minimal, extends BaseAPI
- **Asset.js**: ~50 lines - Multiple endpoint methods
- **Category.js**: ~60 lines - Full CRUD operations
- **master.spec.js**: ~50 lines - 6 test cases
- **asset.spec.js**: ~180 lines - 15+ test cases
- **Report.js**: ~40 lines - Report endpoints
- **integration.spec.js**: ~250 lines - 10+ integration tests

**Total Lines**: ~600 lines of well-organized code + ~400 lines of test data JSON

## Next Steps

1. Run `npx playwright test` to verify all tests pass
2. Review test results in `playwright-report/`
3. Add custom test data as needed in `util/` folder
4. Extend tests based on API growth
5. Keep README.md updated with new test information
