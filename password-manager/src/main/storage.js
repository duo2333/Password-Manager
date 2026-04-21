const fs = require('fs');
const path = require('path');

class Storage {
  constructor(filePath, crypto) {
    this.filePath = filePath;
    this.crypto = crypto;
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  exists() {
    return fs.existsSync(this.filePath);
  }

  loadMasterKey() {
    if (!this.exists()) return null;
    const data = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
    return { salt: data.salt, masterKeyHash: data.masterKeyHash };
  }

  saveMasterKey(salt, masterKeyHash) {
    const data = {
      version: '1.0.0',
      salt,
      masterKeyHash,
      entries: null
    };
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  loadEntries() {
    if (!this.exists()) return [];
    const raw = fs.readFileSync(this.filePath, 'utf8');
    const data = JSON.parse(raw);
    if (!data.encryptedEntries) return [];
    return this.crypto.decrypt(data.encryptedEntries);
  }

  saveEntries(entries) {
    const raw = fs.readFileSync(this.filePath, 'utf8');
    const data = JSON.parse(raw);
    data.encryptedEntries = this.crypto.encrypt(entries);
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }
}

module.exports = Storage;
