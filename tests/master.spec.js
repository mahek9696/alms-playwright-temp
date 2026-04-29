import { test, expect } from '@playwright/test';
import { MasterAPI } from '../pages/Master.js';

test.describe('Master Data Tests', () => {
  let master;

  test.beforeEach(async ({ request }) => {
    master = new MasterAPI(request);
  });

  test.describe('Master Endpoints', () => {
    test('positive: get status list', async () => {
      const res = await master.getStatus();
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toBeTruthy();
      expect(Array.isArray(body?.data || body)).toBe(true);
    });

    test('positive: get users list', async () => {
      const res = await master.getUsers();
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toBeTruthy();
      expect(Array.isArray(body?.data || body)).toBe(true);
    });

    test('positive: get roles list', async () => {
      const res = await master.getRoles();
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toBeTruthy();
      expect(Array.isArray(body?.data || body)).toBe(true);
    });

    test('positive: get data types list', async () => {
      const res = await master.getDataTypes();
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toBeTruthy();
      expect(Array.isArray(body?.data || body)).toBe(true);
    });

    test('positive: get resource types list', async () => {
      const res = await master.getResourceTypes();
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toBeTruthy();
      expect(Array.isArray(body?.data || body)).toBe(true);
    });
  });

  test.describe('Master Data Consistency', () => {
    test('positive: all master data endpoints return valid responses', async () => {
      const statusRes = await master.getStatus();
      const usersRes = await master.getUsers();
      const rolesRes = await master.getRoles();
      const dataTypesRes = await master.getDataTypes();
      const resourceTypesRes = await master.getResourceTypes();

      expect(statusRes.status()).toBe(200);
      expect(usersRes.status()).toBe(200);
      expect(rolesRes.status()).toBe(200);
      expect(dataTypesRes.status()).toBe(200);
      expect(resourceTypesRes.status()).toBe(200);
    });
  });
});
