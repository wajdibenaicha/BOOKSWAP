const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Book = require('../models/Book');

const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();



const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/books';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, 'book-' + uniqueName + ext);
  }
});



const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    cb(null, true);
  } else {
    cb(new Error('Seules les images sont autorisées'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: fileFilter
});

const auth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
      return res.status(401).json({ error: 'Token manquant' });
    }
    
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Format de token invalide' });
    }
    
    const token = authHeader.replace('Bearer ', '');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({ _id: decoded.userId });
    
    if (!user) {
      return res.status(401).json({ error: 'Utilisateur non trouvé' });
    }
    
    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Erreur d\'authentification' });
  }
};

router.post('/books', auth, upload.single('image'), async (req, res) => {
  try {
    const bookData = {
      ...req.body,
      owner: req.user._id
    };

  
    if (req.file) {
      bookData.image = req.file.path; 
      bookData.imageUrl = `${req.protocol}://${req.get('host')}/${req.file.path}`; 
      
    
      if (!bookData.coverUrl || bookData.coverUrl === 'https://via.placeholder.com/150x200?text=Book+Cover') {
        bookData.coverUrl = bookData.imageUrl;
      }
    }

    const book = new Book(bookData);
    await book.save();
    
    res.status(201).json(book);
  } catch (error) {
  
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: error.message });
  }
});
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({ error: 'Utilisateur déjà existant' });
    }
    
    const user = new User({ username, email, password });
    await user.save();
    
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);
    
    res.status(201).json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        points: user.points
      },
      token
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Email ou mot de passe incorrect' });
    }
    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Email ou mot de passe incorrect' });
    }
    
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);
    
    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        points: user.points
      },
      token
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/profile', auth, async (req, res) => {
  res.json({
    user: req.user
  });
});

router.post('/books', auth, async (req, res) => {
  try {
    const book = new Book({
      ...req.body,
      owner: req.user._id
    });
    
    await book.save();
    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/books', async (req, res) => {
  try {
    const books = await Book.find({ status: 'available' })
      .populate('owner', 'username')
      .sort({ createdAt: -1 });
    
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/my-books', auth, async (req, res) => {
  try {
    const books = await Book.find({ owner: req.user._id })
      .sort({ createdAt: -1 });
    
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/books/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('owner', 'username email');
    
    if (!book) {
      return res.status(404).json({ error: 'Livre non trouvé' });
    }
    
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


router.patch('/books/:id', auth, upload.single('image'), async (req, res) => {
  try {
    const book = await Book.findOne({
      _id: req.params.id,
      owner: req.user._id
    });
    
    if (!book) {
      return res.status(404).json({ error: 'Livre non trouvé' });
    }

    
    Object.keys(req.body).forEach(key => {
      if (key !== 'image') { 
        book[key] = req.body[key];
      }
    });

    
    if (req.file) {
      
      if (book.image && fs.existsSync(book.image)) {
        fs.unlinkSync(book.image);
      }
      
      book.image = req.file.path;
      book.imageUrl = `${req.protocol}://${req.get('host')}/${req.file.path}`;
      
      
      book.coverUrl = book.imageUrl;
    }

    await book.save();
    res.json(book);
  } catch (error) {
    
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: error.message });
  }
});

router.delete('/books/:id', auth, async (req, res) => {
  try {
    const book = await Book.findOne({
      _id: req.params.id,
      owner: req.user._id
    });
    
    if (!book) {
      return res.status(404).json({ error: 'Livre non trouvé' });
    }

    
    if (book.image && fs.existsSync(book.image)) {
      fs.unlinkSync(book.image);
    }

    await book.deleteOne();
    
    res.json({ message: 'Livre supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/books/:id/request', auth, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    
    if (!book) {
      return res.status(404).json({ error: 'Livre non trouvé' });
    }
    
    if (book.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ error: 'Vous ne pouvez pas demander votre propre livre' });
    }
    
    if (book.status !== 'available') {
      return res.status(400).json({ error: 'Livre non disponible' });
    }
    
    book.status = 'reserved';
    await book.save();
    
    res.json({ 
      message: 'Demande d\'échange envoyée',
      book 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/upload', auth, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucune image uploadée' });
    }

    const imageUrl = `${req.protocol}://${req.get('host')}/${req.file.path}`;

    res.json({
      success: true,
      imageUrl: imageUrl,
      fileInfo: {
        filename: req.file.filename,
        path: req.file.path,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



module.exports = router;