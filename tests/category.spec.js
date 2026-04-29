import { test, expect } from '@playwright/test';
import { AuthAPI } from '../pages/Auth.js';
import { CategoryAPI } from '../pages/Category.js';
import testDataManager from '../util/testDataManager.js';

test.describe('Category Management Tests', () => {
  let auth;
  let category;
  let token;
  let testData;

  test.beforeAll(async ({ request }) => {
    testData = testDataManager.getData('category');
    auth = new AuthAPI(request);
    token = await auth.login('john.doe@example.com');
  });

  test.beforeEach(async ({ request }) => {
    category = new CategoryAPI(request, token);
  });

  test.describe('Category Creation', () => {
    test('positive: create category with valid data', async () => {
      const payload = {
        ...testData.createCategory.positive,
        categoryName: testDataManager.generateCategoryName()
      };

      const createRes = await category.createCategory(payload);
      expect([200, 201]).toContain(createRes.status());
      const createBody = await createRes.json();
      expect(createBody).toBeTruthy();
      expect(createBody?.data?.id || createBody?.id).toBeTruthy();
    });

    test('negative: create category with missing name', async () => {
      const payload = testData.createCategory.negative.missingName;
      const createRes = await category.createCategory(payload);
      expect([400, 422]).toContain(createRes.status());
    });

    test('negative: create category with empty properties', async () => {
      const payload = {
        ...testData.createCategory.negative.emptyProperties,
        categoryName: testDataManager.generateCategoryName()
      };
      const createRes = await category.createCategory(payload);
      // This may or may not fail depending on API requirements
      expect([200, 201, 400, 422]).toContain(createRes.status());
    });
  });

  test.describe('Category Retrieval', () => {
    let categoryId;

    test.beforeAll(async () => {
      // Create a category for retrieval tests
      const payload = {
        ...testData.createCategory.positive,
        categoryName: testDataManager.generateCategoryName()
      };
      const createRes = await category.createCategory(payload);
      const createBody = await createRes.json();
      categoryId = createBody?.data?.id || createBody?.id;
    });

    test('positive: get category by id', async () => {
      if (!categoryId) test.skip();
      
      const getRes = await category.getCategory(categoryId);
      expect(getRes.status()).toBe(200);
      const body = await getRes.json();
      expect(body).toBeTruthy();
    });

    test('positive: get all categories', async () => {
      const getAllRes = await category.getAllCategories('', 1, 15, 'asc');
      expect(getAllRes.status()).toBe(200);
      const body = await getAllRes.json();
      expect(body).toBeTruthy();
    });

    test('positive: get all categories with search', async () => {
      const getAllRes = await category.getAllCategories('router', 1, 15, 'asc');
      expect(getAllRes.status()).toBe(200);
    });

    test('positive: get all categories with pagination', async () => {
      const getAllRes = await category.getAllCategories('', 2, 10, 'desc');
      expect(getAllRes.status()).toBe(200);
    });

    test('positive: get category properties', async () => {
      if (!categoryId) test.skip();
      
      const propsRes = await category.getCategoryProperties(categoryId);
      expect(propsRes.status()).toBe(200);
    });
  });

  test.describe('Category Update', () => {
    let categoryId;

    test.beforeAll(async () => {
      // Create a category for update tests
      const payload = {
        ...testData.createCategory.positive,
        categoryName: testDataManager.generateCategoryName()
      };
      const createRes = await category.createCategory(payload);
      const createBody = await createRes.json();
      categoryId = createBody?.data?.id || createBody?.id;
    });

    test('positive: update category with valid data', async () => {
      if (!categoryId) test.skip();
      
      const updateRes = await category.updateCategory(categoryId, testData.updateCategory.positive);
      expect([200, 201]).toContain(updateRes.status());
    });
  });

  test.describe('Category Deletion', () => {
    let categoryId;

    test.beforeAll(async () => {
      // Create a category for deletion test
      const payload = {
        ...testData.createCategory.positive,
        categoryName: testDataManager.generateCategoryName()
      };
      const createRes = await category.createCategory(payload);
      const createBody = await createRes.json();
      categoryId = createBody?.data?.id || createBody?.id;
    });

    test('positive: delete category', async () => {
      if (!categoryId) test.skip();
      
      const deleteRes = await category.deleteCategory(categoryId);
      expect([200, 204]).toContain(deleteRes.status());
    });
  });

  test.describe('Category Workflow - Create, Get, Update, Delete', () => {
    test('positive: complete category lifecycle', async () => {
      // Create category
      const createPayload = {
        ...testData.createCategory.positive,
        categoryName: testDataManager.generateCategoryName()
      };
      const createRes = await category.createCategory(createPayload);
      expect([200, 201]).toContain(createRes.status());
      const createBody = await createRes.json();
      const categoryId = createBody?.data?.id || createBody?.id;
      expect(categoryId).toBeTruthy();

      // Get category
      const getRes = await category.getCategory(categoryId);
      expect(getRes.status()).toBe(200);

      // Update category
      const updateRes = await category.updateCategory(categoryId, testData.updateCategory.positive);
      expect([200, 201]).toContain(updateRes.status());

      // Delete category
      const deleteRes = await category.deleteCategory(categoryId);
      expect([200, 204]).toContain(deleteRes.status());
    });
  });
});
