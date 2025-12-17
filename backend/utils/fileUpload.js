const fs = require('fs');
const path = require('path');

class FileUpload {
  static deleteFile(filePath) {
    return new Promise((resolve, reject) => {
      if (!filePath || !fs.existsSync(filePath)) {
        resolve(false);
        return;
      }

      fs.unlink(filePath, (err) => {
        if (err) {
          console.error('Erreur suppression fichier:', err);
          reject(err);
        } else {
          resolve(true);
        }
      });
    });
  }

  static generateImageUrl(req, filePath) {
    if (!filePath) return null;
    return `${req.protocol}://${req.get('host')}/${filePath}`;
  }

  static isValidImageType(mimetype) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    return validTypes.includes(mimetype);
  }

  static getFileExtension(filename) {
    return path.extname(filename).toLowerCase();
  }
}

module.exports = FileUpload;