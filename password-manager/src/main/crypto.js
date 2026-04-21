const CryptoJS = require('crypto-js');

class Crypto {
  constructor() {
    this.masterKey = null;
    this.salt = null;
  }

  async initFromNewPassword(password) {
    this.salt = CryptoJS.lib.WordArray.random(128 / 8).toString();
    const derivedKey = CryptoJS.PBKDF2(password, CryptoJS.enc.Hex.parse(this.salt), {
      keySize: 256 / 32,
      iterations: 100000
    });
    this.masterKey = derivedKey.toString();
    const masterKeyHash = CryptoJS.SHA256(this.masterKey).toString();
    return { salt: this.salt, masterKeyHash };
  }

  async initFromExistingPassword(password, salt, masterKeyHash) {
    this.salt = salt;
    const derivedKey = CryptoJS.PBKDF2(password, CryptoJS.enc.Hex.parse(this.salt), {
      keySize: 256 / 32,
      iterations: 100000
    });
    this.masterKey = derivedKey.toString();
    const computedHash = CryptoJS.SHA256(this.masterKey).toString();
    return computedHash === masterKeyHash;
  }

  encrypt(data) {
    if (!this.masterKey) throw new Error('Not initialized');
    const iv = CryptoJS.lib.WordArray.random(128 / 8).toString();
    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), CryptoJS.enc.Hex.parse(this.masterKey), {
      iv: CryptoJS.enc.Hex.parse(iv),
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    return {
      iv,
      ciphertext: encrypted.ciphertext.toString(),
      salt: this.salt
    };
  }

  decrypt(encryptedData) {
    if (!this.masterKey) throw new Error('Not initialized');
    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext: CryptoJS.enc.Hex.parse(encryptedData.ciphertext) },
      CryptoJS.enc.Hex.parse(this.masterKey),
      {
        iv: CryptoJS.enc.Hex.parse(encryptedData.iv),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      }
    );
    return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
  }
}

module.exports = Crypto;
