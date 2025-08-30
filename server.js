const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const mysql = require('mysql2/promise');
const fs = require('fs');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Разрешены только изображения!'));
    }
  }
});

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'news_website',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool;

const connectDB = async () => {
  try {
    pool = mysql.createPool(dbConfig);
    const connection = await pool.getConnection();
    console.log('Подключение к MySQL успешно установлено');
    
    await createTables();
    
    connection.release();
  } catch (error) {
    console.error('Ошибка подключения к MySQL:', error);
    console.log(' Запускаем сервер без базы данных (mock режим)');
    return false;
  }
  return true;
};

const createTables = async () => {
  const connection = await pool.getConnection();
  
  try {
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) NOT NULL UNIQUE,
        role ENUM('user', 'admin') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS news (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        image_path VARCHAR(500),
        user_id INT,
        published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS comments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        text TEXT NOT NULL,
        user_id INT,
        news_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (news_id) REFERENCES news(id) ON DELETE CASCADE
      )
    `);

    await connection.execute(`
      INSERT IGNORE INTO users (username, role) VALUES ('admin', 'admin')
    `);

    console.log('Таблицы базы данных созданы/проверены');
  } catch (error) {
    console.error('Ошибка создания таблиц:', error);
    throw error;
  } finally {
    connection.release();
  }
};

let mockNews = [
  {
    id: 1,
    title: 'Добро пожаловать в новостной портал!',
    content: 'Это ваш первый новостной портал. Здесь вы можете создавать, читать и комментировать новости.',
    image_path: null,
    published_at: new Date().toISOString(),
    author: 'Администратор'
  }
];

let mockComments = [
  {
    id: 1,
    text: 'Отличная новость! Спасибо за информацию.',
    news_id: 1,
    created_at: new Date().toISOString(),
    author: 'Пользователь'
  }
];

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    database: pool ? 'connected' : 'mock mode'
  });
});

app.get('/api/news', async (req, res) => {
  try {
    if (pool) {
      const [rows] = await pool.execute(`
        SELECT n.id, n.title, n.image_path, n.published_at, u.username as author
        FROM news n 
        LEFT JOIN users u ON n.user_id = u.id 
        ORDER BY n.published_at DESC
      `);
      res.json(rows);
    } else {
      res.json(mockNews);
    }
  } catch (error) {
    console.error('Ошибка получения новостей:', error);
    res.json(mockNews);
  }
});

app.get('/api/news/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (pool) {
      const [rows] = await pool.execute(`
        SELECT n.*, u.username as author
        FROM news n 
        LEFT JOIN users u ON n.user_id = u.id 
        WHERE n.id = ?
      `, [id]);
      
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Новость не найдена' });
      }
      
      res.json(rows[0]);
    } else {
      const news = mockNews.find(n => n.id === parseInt(id));
      if (!news) {
        return res.status(404).json({ error: 'Новость не найдена' });
      }
      res.json(news);
    }
  } catch (error) {
    console.error('Ошибка получения новости:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.post('/api/news', upload.single('image'), async (req, res) => {
  try {
    const { title, content, username } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ error: 'Заголовок и содержимое обязательны' });
    }
    
    if (pool) {
      let [userRows] = await pool.execute(
        'SELECT id FROM users WHERE username = ?',
        [username || 'Anonymous']
      );
      
      let userId;
      if (userRows.length === 0) {
        const [result] = await pool.execute(
          'INSERT INTO users (username) VALUES (?)',
          [username || 'Anonymous']
        );
        userId = result.insertId;
      } else {
        userId = userRows[0].id;
      }
      
      const imagePath = req.file ? `/uploads/${req.file.filename}` : null;
      
      const [result] = await pool.execute(
        'INSERT INTO news (title, content, image_path, user_id) VALUES (?, ?, ?, ?)',
        [title, content, imagePath, userId]
      );
      
      const newsId = result.insertId;
      
      const [newsRows] = await pool.execute(
        'SELECT * FROM news WHERE id = ?',
        [newsId]
      );
      
      res.status(201).json(newsRows[0]);
    } else {
      const newNews = {
        id: Date.now(),
        title,
        content,
        image_path: req.file ? `/uploads/${req.file.filename}` : null,
        published_at: new Date().toISOString(),
        author: username || 'Anonymous'
      };
      
      mockNews.unshift(newNews);
      res.status(201).json(newNews);
    }
  } catch (error) {
    console.error('Ошибка создания новости:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.delete('/api/news/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (pool) {
      await pool.execute('DELETE FROM news WHERE id = ?', [id]);
    } else {
      mockNews = mockNews.filter(n => n.id !== parseInt(id));
      mockComments = mockComments.filter(c => c.news_id !== parseInt(id));
    }
    
    res.json({ message: 'Новость успешно удалена' });
  } catch (error) {
    console.error('Ошибка удаления новости:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.get('/api/comments', async (req, res) => {
  try {
    const { news_id } = req.query;
    
    if (pool) {
      let query = `
        SELECT c.*, u.username as author, n.title as news_title
        FROM comments c
        LEFT JOIN users u ON c.user_id = u.id
        LEFT JOIN news n ON c.news_id = n.id
      `;
      
      let params = [];
      
      if (news_id) {
        query += ' WHERE c.news_id = ?';
        params.push(news_id);
      }
      
      query += ' ORDER BY c.created_at DESC';
      
      const [rows] = await pool.execute(query, params);
      res.json(rows);
    } else {
      let comments = mockComments;
      if (news_id) {
        comments = mockComments.filter(c => c.news_id === parseInt(news_id));
      }
      res.json(comments);
    }
  } catch (error) {
    console.error('Ошибка получения комментариев:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.post('/api/comments', async (req, res) => {
  try {
    const { text, news_id, username } = req.body;
    
    if (!text || !news_id) {
      return res.status(400).json({ error: 'Текст комментария и ID новости обязательны' });
    }
    
    if (pool) {
      const [newsRows] = await pool.execute('SELECT * FROM news WHERE id = ?', [news_id]);
      
      if (newsRows.length === 0) {
        return res.status(404).json({ error: 'Новость не найдена' });
      }
      
      let [userRows] = await pool.execute(
        'SELECT id FROM users WHERE username = ?',
        [username || 'Anonymous']
      );
      
      let userId;
      if (userRows.length === 0) {
        const [result] = await pool.execute(
          'INSERT INTO users (username) VALUES (?)',
          [username || 'Anonymous']
        );
        userId = result.insertId;
      } else {
        userId = userRows[0].id;
      }
      
      const [result] = await pool.execute(
        'INSERT INTO comments (text, user_id, news_id) VALUES (?, ?, ?)',
        [text, userId, news_id]
      );
      
      const commentId = result.insertId;
      
      const [commentRows] = await pool.execute(`
        SELECT c.*, u.username as author
        FROM comments c
        LEFT JOIN users u ON c.user_id = u.id
        WHERE c.id = ?
      `, [commentId]);
      
      res.status(201).json(commentRows[0]);
    } else {
      const newComment = {
        id: Date.now(),
        text,
        news_id: parseInt(news_id),
        created_at: new Date().toISOString(),
        author: username || 'Anonymous'
      };
      
      mockComments.unshift(newComment);
      res.status(201).json(newComment);
    }
  } catch (error) {
    console.error('Ошибка создания комментария:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.delete('/api/comments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (pool) {
      await pool.execute('DELETE FROM comments WHERE id = ?', [id]);
    } else {
      mockComments = mockComments.filter(c => c.id !== parseInt(id));
    }
    
    res.json({ message: 'Комментарий успешно удален' });
  } catch (error) {
    console.error('Ошибка удаления комментария:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.get('/api/users', async (req, res) => {
  try {
    if (pool) {
      const [rows] = await pool.execute(`
        SELECT id, username, role, created_at
        FROM users
        ORDER BY created_at DESC
      `);
      res.json(rows);
    } else {
      res.json([
        { id: 1, username: 'admin', role: 'admin', created_at: new Date().toISOString() },
        { id: 2, username: 'Anonymous', role: 'user', created_at: new Date().toISOString() }
      ]);
    }
  } catch (error) {
    console.error('Ошибка получения пользователей:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Database: ${pool ? 'Connected' : 'Mock mode'}`);
      console.log(`Frontend: http://localhost:3000`);
      console.log(` API: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
