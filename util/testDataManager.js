import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class TestDataManager {
  constructor() {
    this.dataCache = {};
    this.loadAllData();
  }

  loadAllData() {
    const dataDir = path.join(__dirname, '.');
    const jsonFiles = fs.readdirSync(dataDir).filter(file => file.endsWith('Data.json'));
    
    jsonFiles.forEach(file => {
      const key = file.replace('Data.json', '');
      const filePath = path.join(dataDir, file);
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      this.dataCache[key] = JSON.parse(fileContent);
    });
  }

  getData(dataType) {
    return this.dataCache[dataType] || null;
  }

  getTestData(dataType, category, testCase) {
    const data = this.dataCache[dataType];
    if (!data) throw new Error(`Data type ${dataType} not found`);
    if (!data[category]) throw new Error(`Category ${category} not found in ${dataType}`);
    if (!data[category][testCase]) throw new Error(`Test case ${testCase} not found in ${dataType}/${category}`);
    return data[category][testCase];
  }

  generateUniqueName(prefix = 'test') {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  generateAssetName() {
    return this.generateUniqueName('asset');
  }

  generateCategoryName() {
    return this.generateUniqueName('category');
  }

  generateSerialNumber() {
    return `SN-${Date.now()}`;
  }
}

export default new TestDataManager();
