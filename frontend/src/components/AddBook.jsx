import { useState } from 'react';
import axios from 'axios';
import '../App.css';


function AddBook({ onBookAdded, onCancel }) {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    description: '',
    condition: 'good',
  });
  
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.author) {
      alert('Le titre et l\'auteur sont obligatoires');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const formDataObj = new FormData();
      
      
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          formDataObj.append(key, formData[key]);
        }
      });
      
      
      if (selectedFile) {
        formDataObj.append('image', selectedFile);
      }

      setUploading(true);
      
      const response = await axios.post('http://localhost:5000/api/books', formDataObj, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      
      setFormData({
        title: '',
        author: '',
        isbn: '',
        description: '',
        condition: 'good',
      });
      setSelectedFile(null);
      setPreview('');
      
      
      if (onBookAdded) {
        onBookAdded(response.data);
      }
      
      alert('Livre ajouté avec succès!');
    } catch (error) {
      console.error('Erreur:', error);
      alert(error.response?.data?.error || 'Erreur lors de l\'ajout du livre');
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      
      if (file.size > 5 * 1024 * 1024) {
        alert('Le fichier est trop volumineux (max 5MB)');
        return;
      }
      
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleCancel = () => {
    setFormData({
      title: '',
      author: '',
      isbn: '',
      description: '',
      condition: 'good',
    });
    setSelectedFile(null);
    setPreview('');
    
    if (onCancel) {
      onCancel();
    }
  };

  return (
    <div className="add-book-form">
      <h3> Ajouter un livre à échanger</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Titre *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="Titre du livre"
          />
        </div>

        <div className="form-group">
          <label>Auteur *</label>
          <input
            type="text"
            name="author"
            value={formData.author}
            onChange={handleChange}
            required
            placeholder="Nom de l'auteur"
          />
        </div>

        <div className="form-group">
          <label>ISBN </label>
          <input
            type="text"
            name="isbn"
            value={formData.isbn}
            onChange={handleChange}
            placeholder="Code ISBN"
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Description du livre"
            rows="3"
          />
        </div>

        <div className="form-group">
          <label>Condition</label>
          <select
            name="condition"
            value={formData.condition}
            onChange={handleChange}
          >
            <option value="excellent">Excellent</option>
            <option value="good">Bon</option>
            <option value="fair">Correct</option>
            <option value="poor">Usé</option>
          </select>
        </div>

        
        <div className="form-group">
          <label> Couverture du livre </label>
          
          {!preview ? (
            <div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="file-input"
              />
              
            </div>
          ) : (
            <div className="image-preview">
              <img 
                src={preview} 
                alt="Aperçu" 
                className="preview-img"
                style={{ maxWidth: '200px', maxHeight: '200px' }}
              />
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  setPreview('');
                }}
                className="btn btn-danger"
                style={{ marginTop: '10px' }}
              >
                Supprimer l'image
              </button>
            </div>
          )}
        </div>

        <div className="form-actions">
          <button 
            type="submit" 
            className="btn btn-success"
            disabled={uploading}
          >
            {uploading ? 'Ajout en cours...' : 'Ajouter le livre'}
          </button>
          
          <button 
            type="button" 
            onClick={handleCancel}
            className="btn logout-btn"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddBook;