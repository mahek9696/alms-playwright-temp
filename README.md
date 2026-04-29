# ALMS Playwright Automated Tests

## Project Structure

```
├── pages/                    # Page Object Model (API classes)
│   ├── BaseAPI.js           # Base class with common API utilities
│   ├── Auth.js              # Authentication API endpoints
│   ├── Asset.js             # Asset management API endpoints
│   ├── Category.js          # Category management API endpoints
│   ├── Master.js            # Master data endpoints
│   └── Report.js            # Report generation endpoints
├── tests/                   # Test files (organized by module)
│   ├── auth.spec.js         # Authentication tests
│   ├── asset.spec.js        # Asset management tests
│   ├── category.spec.js     # Category management tests
│   ├── master.spec.js       # Master data tests
│   ├── report.spec.js       # Report generation tests
│   └── integration.spec.js  # Cross-module integration tests
├── util/                    # Utilities and test data
│   ├── testDataManager.js   # Test data loader and helper functions
│   ├── authData.json        # Authentication test data
│   ├── assetData.json       # Asset management test data
│   ├── categoryData.json    # Category management test data
│   └── reportData.json      # Report generation test data
└── README.md               # This file
```

## Test Coverage

### Authentication (auth.spec.js)
- Token generation with valid email
- Token validation
- JWT format verification
- Fallback token handling

### Asset Management (asset.spec.js)
- **Creation**: Positive and negative test cases for asset creation
- **Retrieval**: Get single asset, dashboard with pagination/search
- **Update**: Modify asset properties
- **Assignment**: Assign asset to users with validation
- **Return**: Return assigned assets
- **Lifecycle**: Complete workflow (Create → Get → Assign → Return)

### Category Management (category.spec.js)
- **Creation**: Positive and negative test cases
- **Retrieval**: Get single category, list all with filters
- **Update**: Modify category properties
- **Properties**: Get category-specific properties
- **Deletion**: Remove categories
- **Lifecycle**: Complete workflow (Create → Get → Update → Delete)

### Master Data (master.spec.js)
- Status list
- Users list
- Roles list
- Data types list
- Resource types list

### Report Generation (report.spec.js)
- Asset report list (JSON)
- Asset report export (Excel)
- Asset report export (PDF)
- Report filtering and parameters
- Content-type validation
- File disposition headers

### Integration Tests (integration.spec.js)
- Cross-module workflows (Category + Asset)
- Multi-asset report generation
- Master data dependency verification
- Dashboard pagination and filtering
- Error handling and edge cases
- Concurrent operations

## Data Management

Test data is organized in JSON files within the `util/` folder:

### assetData.json
```json
{
  "createAsset": {
    "positive": { /* valid asset payload */ },
    "negative": {
      "missingName": { /* invalid payload */ },
      "invalidCost": { /* invalid payload */ }
    }
  },
  "updateAsset": { /* update payloads */ },
  "assignAsset": { /* assignment payloads */ }
}
```

### categoryData.json
```json
{
  "createCategory": { /* category payloads */ },
  "updateCategory": { /* update payloads */ },
  "getAllCategory": { /* query parameters */ }
}
```

### authData.json
```json
{
  "generateToken": { /* auth payloads */ },
  "credentials": { /* test user credentials */ }
}
```

### reportData.json
```json
{
  "assetReportList": { /* report query parameters */ },
  "reportFormats": { /* format specifications */ }
}
```

## Test Data Manager (testDataManager.js)

Utility class for managing test data:

### Methods

- `getData(dataType)` - Get all data for a type
- `getTestData(dataType, category, testCase)` - Get specific test data
- `generateUniqueName(prefix)` - Generate unique identifiers
- `generateAssetName()` - Generate unique asset names
- `generateCategoryName()` - Generate unique category names
- `generateSerialNumber()` - Generate unique serial numbers

### Usage Example

```javascript
import testDataManager from '../util/testDataManager.js';

const assetData = testDataManager.getData('asset');
const createPayload = assetData.createAsset.positive;

const uniqueName = testDataManager.generateAssetName();
```

## Base API Class

All API classes extend `BaseAPI` which provides:

- `_authHeaders()` - Returns authorization headers
- `_defaultHeaders()` - Returns default headers with auth
- `_makeRequest(method, endpoint, options)` - Generic HTTP request handler
- `_validateResponse(response, expectedStatus)` - Response validation
- `_getResponseData(response)` - Parse response (JSON or text)

## Running Tests

### Run all tests
```bash
npx playwright test
```

### Run specific test file
```bash
npx playwright test tests/asset.spec.js
```

### Run tests matching pattern
```bash
npx playwright test -g "asset"
```

### Run tests in debug mode
```bash
npx playwright test --debug
```

### Run with reporter
```bash
npx playwright test --reporter=html
```

### Run in headed mode (see browser)
```bash
npx playwright test --headed
```

## Configuration

### Environment Variables

Set these variables for test execution:

```bash
# Optional - uses fallback if not set
TEST_EMAIL=admin@example.com
TEST_TOKEN=your-jwt-token
```

### Base URL

Update `baseUrl` in `playwright.config.js`:

```javascript
use: {
  baseURL: 'http://localhost:5109',
  // or
  baseURL: 'http://192.168.0.42:5003',
}
```

## Test Design Patterns

### 1. Positive Test Cases
Valid inputs and expected success responses

### 2. Negative Test Cases
Invalid inputs and expected error responses (400, 422, etc.)

### 3. Data-Driven Tests
Tests use JSON data files for easy maintenance

### 4. Reusable Data
TestDataManager provides common test data and generation utilities

### 5. Page Object Model
API endpoints grouped in logical classes extending BaseAPI

### 6. Lifecycle Tests
Complete workflows testing end-to-end scenarios

## Example Test Structure

```javascript
import { test, expect } from '@playwright/test';
import { AuthAPI } from '../pages/Auth.js';
import { AssetAPI } from '../pages/Asset.js';
import testDataManager from '../util/testDataManager.js';

test.describe('Asset Management Tests', () => {
  let asset;
  let token;
  let testData;

  test.beforeAll(async ({ request }) => {
    testData = testDataManager.getData('asset');
    const auth = new AuthAPI(request);
    token = await auth.login('john.doe@example.com');
  });

  test.beforeEach(async ({ request }) => {
    asset = new AssetAPI(request, token);
  });

  test('positive: create asset with valid data', async () => {
    const payload = {
      ...testData.createAsset.positive,
      assetName: testDataManager.generateAssetName()
    };

    const res = await asset.createAsset(payload);
    expect([200, 201]).toContain(res.status());
    expect(await res.json()).toBeTruthy();
  });
});
```

## Best Practices

1. **Data Generation**: Always use `testDataManager.generateXxx()` for unique values
2. **Assertions**: Check status codes before parsing responses
3. **Error Handling**: Use negative test cases to validate error responses
4. **Reusability**: Extract common operations into base classes
5. **Documentation**: Use descriptive test names and comments
6. **Cleanup**: Tests should be independent and not rely on execution order
7. **Isolation**: Use `test.beforeAll()` for setup and `test.beforeEach()` for per-test setup

## Troubleshooting

### Token Expiration
If tests fail with 401 errors:
- Update `FALLBACK_COLLECTION_TOKEN` in `Auth.js`
- Or set `TEST_TOKEN` environment variable

### Base URL Issues
- Verify API server is running
- Check `baseUrl` in `playwright.config.js`
- Confirm network connectivity

### Flaky Tests
- Add wait conditions for async operations
- Use proper assertion retries with Playwright
- Ensure test data is unique

## Maintenance

### Adding New Tests
1. Create test data in `util/` JSON file
2. Add methods to appropriate API class
3. Create test file following existing patterns
4. Update this README

### Updating Test Data
1. Edit JSON files in `util/` folder
2. No code changes required for most data updates
3. Use `testDataManager` for consistent access

### Adding New API Endpoints
1. Add method to appropriate API class
2. Extend `BaseAPI` if creating new class
3. Create corresponding test file
4. Add test data to JSON files
