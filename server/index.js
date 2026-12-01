import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { initDb, getDb, saveDb } from './db.js';
import { isSupabaseEnabled, uploadToSupabaseStorage, supabase, STORE_TABLE } from './supabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'ikn_properties_super_secret_jwt_key_2026';

// Middleware
app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Static uploads folder
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use('/uploads', express.static(UPLOADS_DIR));

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token.' });
    }
    req.user = user;
    next();
  });
};

// ================= FILE UPLOAD CONFIG & ROUTES =================
const buildUniqueFilename = (originalName = 'image.jpg', fallbackExt = '') => {
  const rawExt = path.extname(originalName).toLowerCase();
  const ext = rawExt || fallbackExt || '.jpg';
  const cleanName = path
    .basename(originalName, rawExt)
    .replace(/[^a-zA-Z0-9_-]/g, '_') || 'image';
  const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  return `${cleanName}-${uniqueSuffix}${ext}`;
};

const saveUploadedBuffer = async (buffer, originalName, mimetype = 'image/jpeg') => {
  let fallbackExt = '.jpg';
  if (mimetype.includes('png')) fallbackExt = '.png';
  else if (mimetype.includes('webp')) fallbackExt = '.webp';
  else if (mimetype.includes('gif')) fallbackExt = '.gif';
  else if (mimetype.includes('svg')) fallbackExt = '.svg';

  const filename = buildUniqueFilename(originalName, fallbackExt);

  if (isSupabaseEnabled()) {
    const publicUrl = await uploadToSupabaseStorage(buffer, filename, mimetype);
    return { url: publicUrl, filename, storage: 'supabase' };
  }

  // Local fallback if Supabase env vars are not configured
  const filePath = path.join(UPLOADS_DIR, filename);
  fs.writeFileSync(filePath, buffer);
  return { url: `/uploads/${filename}`, filename, storage: 'local' };
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB max
  fileFilter: (req, file, cb) => {
    const allowedExts = /jpeg|jpg|png|webp|gif|svg|avif/;
    const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
    if (file.mimetype.startsWith('image/') || allowedExts.test(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (JPG, PNG, WebP, GIF, SVG, AVIF) are allowed!'));
    }
  }
});

// Single image upload
app.post('/api/upload', authenticateToken, (req, res) => {
  upload.single('image')(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ error: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No image file was received.' });
    }
    try {
      const saved = await saveUploadedBuffer(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype
      );
      res.json({
        message: 'Image uploaded successfully',
        url: saved.url,
        filename: saved.filename,
        size: req.file.size,
        storage: saved.storage
      });
    } catch (uploadErr) {
      console.error('Upload error:', uploadErr);
      res.status(500).json({ error: uploadErr.message || 'Failed to save uploaded image.' });
    }
  });
});

// Multiple images upload (for project detail galleries)
app.post('/api/upload/multiple', authenticateToken, (req, res) => {
  upload.array('images', 25)(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ error: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No image files were received.' });
    }
    try {
      const files = await Promise.all(
        req.files.map(async (f) => {
          const saved = await saveUploadedBuffer(f.buffer, f.originalname, f.mimetype);
          return {
            url: saved.url,
            filename: saved.filename,
            size: f.size,
            storage: saved.storage
          };
        })
      );
      res.json({
        message: `${req.files.length} images uploaded successfully`,
        urls: files.map(f => f.url),
        files
      });
    } catch (uploadErr) {
      console.error('Multiple upload error:', uploadErr);
      res.status(500).json({ error: uploadErr.message || 'Failed to upload gallery images.' });
    }
  });
});

// Base64 upload fallback
app.post('/api/upload/base64', authenticateToken, async (req, res) => {
  const { data, filename } = req.body;
  if (!data) {
    return res.status(400).json({ error: 'No base64 image data provided.' });
  }
  try {
    const matches = data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ error: 'Invalid base64 data string.' });
    }
    const mimeType = matches[1];
    const buffer = Buffer.from(matches[2], 'base64');
    let ext = mimeType.split('/')[1] || 'jpg';
    if (ext === 'jpeg') ext = 'jpg';
    const base = (filename || 'image').replace(/[^a-zA-Z0-9_-]/g, '_');
    const saved = await saveUploadedBuffer(buffer, `${base}.${ext}`, mimeType);
    res.json({
      message: 'Image uploaded successfully',
      url: saved.url,
      filename: saved.filename,
      storage: saved.storage
    });
  } catch (err) {
    console.error('Base64 upload error:', err);
    res.status(500).json({ error: err.message || 'Failed to save base64 image.' });
  }
});

// ================= HEALTH & KEEP-ALIVE ROUTE =================
app.get('/api/health', async (req, res) => {
  const supabaseConfigured = isSupabaseEnabled();
  let supabaseConnected = false;

  if (supabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from(STORE_TABLE).select('key').limit(1);
      supabaseConnected = !error;
    } catch {
      supabaseConnected = false;
    }
  }

  res.json({
    ok: true,
    storage: supabaseConfigured ? 'supabase' : 'local',
    supabaseConnected,
    timestamp: new Date().toISOString()
  });
});

// ================= AUTH ROUTES =================
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Please enter username and password.' });
  }

  const db = await getDb();
  const user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());

  if (!user) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  const validPassword = bcrypt.compareSync(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    message: 'Login successful',
    token,
    user: { id: user.id, username: user.username, role: user.role, name: user.name }
  });
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  const db = await getDb();
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  res.json({
    user: { id: user.id, username: user.username, role: user.role, name: user.name }
  });
});

app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Please provide both current and new password.' });
  }

  const db = await getDb(true);
  const userIndex = db.users.findIndex(u => u.id === req.user.id);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const validPassword = bcrypt.compareSync(currentPassword, db.users[userIndex].password);
  if (!validPassword) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  db.users[userIndex].password = bcrypt.hashSync(newPassword, 10);
  await saveDb(db);

  res.json({ message: 'Password changed successfully.' });
});

// ================= SETTINGS ROUTES =================
app.get('/api/settings', async (req, res) => {
  const db = await getDb();
  res.json(db.settings);
});

app.put('/api/settings', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  db.settings = { ...db.settings, ...req.body };
  await saveDb(db);
  res.json({ message: 'Settings updated successfully', settings: db.settings });
});

app.get('/api/settings/seo', async (req, res) => {
  const db = await getDb();
  res.json(db.settings.seo || {});
});

app.put('/api/settings/seo', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  db.settings.seo = { ...(db.settings.seo || {}), ...req.body };
  await saveDb(db);
  res.json({ message: 'SEO settings updated successfully', seo: db.settings.seo });
});

// ================= SLIDERS ROUTES =================
app.get('/api/sliders', async (req, res) => {
  const db = await getDb();
  res.json(db.sliders || []);
});

app.put('/api/sliders', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  db.sliders = req.body;
  await saveDb(db);
  res.json({ message: 'Sliders updated successfully', sliders: db.sliders });
});

// ================= PROJECTS ROUTES =================
app.get('/api/projects', async (req, res) => {
  const db = await getDb();
  const { status, category } = req.query;
  let list = db.projects || [];
  if (status) {
    list = list.filter(p => p.status.toLowerCase() === status.toLowerCase());
  }
  if (category) {
    list = list.filter(p => p.category.toLowerCase().includes(category.toLowerCase()));
  }
  res.json(list);
});

app.get('/api/projects/:idOrSlug', async (req, res) => {
  const db = await getDb();
  const { idOrSlug } = req.params;
  const project = (db.projects || []).find(p => p.id === idOrSlug || p.slug === idOrSlug);
  if (!project) {
    return res.status(404).json({ error: 'Project not found.' });
  }
  res.json(project);
});

app.post('/api/projects', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  const newProject = {
    id: `proj-${Date.now()}`,
    slug: (req.body.title || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    createdAt: new Date().toISOString(),
    ...req.body
  };
  db.projects = db.projects || [];
  db.projects.unshift(newProject);
  await saveDb(db);
  res.status(201).json({ message: 'Project created successfully', project: newProject });
});

app.put('/api/projects/:id', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  const index = (db.projects || []).findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Project not found.' });
  }
  db.projects[index] = { ...db.projects[index], ...req.body, updatedAt: new Date().toISOString() };
  await saveDb(db);
  res.json({ message: 'Project updated successfully', project: db.projects[index] });
});

app.delete('/api/projects/:id', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  const filtered = (db.projects || []).filter(p => p.id !== req.params.id);
  db.projects = filtered;
  await saveDb(db);
  res.json({ message: 'Project deleted successfully' });
});

// ================= PROGRESS ROUTES =================
app.get('/api/progress', async (req, res) => {
  const db = await getDb();
  const { projectId } = req.query;
  let list = db.progressUpdates || [];
  if (projectId) {
    list = list.filter(p => p.projectId === projectId);
  }
  res.json(list);
});

app.post('/api/progress', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  const newUpdate = {
    id: `prog-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...req.body
  };
  db.progressUpdates = db.progressUpdates || [];
  db.progressUpdates.unshift(newUpdate);

  // Optionally update project's progress percentage
  if (req.body.projectId && req.body.percentage) {
    const projIdx = db.projects.findIndex(p => p.id === req.body.projectId || p.slug === req.body.projectId);
    if (projIdx !== -1) {
      db.projects[projIdx].progressPercentage = Number(req.body.percentage);
    }
  }

  await saveDb(db);
  res.status(201).json({ message: 'Progress update recorded', progress: newUpdate });
});

app.put('/api/progress/:id', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  const index = (db.progressUpdates || []).findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Progress milestone not found.' });
  }

  db.progressUpdates[index] = {
    ...db.progressUpdates[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  // Optionally update project's progress percentage if updated
  if (req.body.projectId && req.body.percentage) {
    const projIdx = (db.projects || []).findIndex(p => p.id === req.body.projectId || p.slug === req.body.projectId);
    if (projIdx !== -1) {
      db.projects[projIdx].progressPercentage = Number(req.body.percentage);
    }
  }

  await saveDb(db);
  res.json({ message: 'Progress milestone updated successfully', progress: db.progressUpdates[index] });
});

app.delete('/api/progress/:id', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  db.progressUpdates = (db.progressUpdates || []).filter(p => p.id !== req.params.id);
  await saveDb(db);
  res.json({ message: 'Progress update deleted' });
});

// ================= LEADS & INQUIRIES ROUTES =================
app.get('/api/leads', authenticateToken, async (req, res) => {
  const db = await getDb();
  res.json(db.leads || []);
});

app.post('/api/leads', async (req, res) => {
  const { name, phone, email, project, serviceType, message } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ error: 'Name and phone number are required.' });
  }

  const db = await getDb(true);
  const newLead = {
    id: `lead-${Date.now()}`,
    name,
    phone,
    email: email || '',
    project: project || 'General',
    serviceType: serviceType || 'Inquiry',
    message: message || '',
    status: 'New',
    createdAt: new Date().toISOString()
  };

  db.leads = db.leads || [];
  db.leads.unshift(newLead);
  await saveDb(db);

  res.status(201).json({
    message: 'Thank you! Your inquiry has been received. Our team will contact you shortly.',
    leadId: newLead.id
  });
});

app.put('/api/leads/:id', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  const idx = (db.leads || []).findIndex(l => l.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Lead not found.' });
  }
  db.leads[idx] = { ...db.leads[idx], ...req.body, updatedAt: new Date().toISOString() };
  await saveDb(db);
  res.json({ message: 'Lead updated successfully', lead: db.leads[idx] });
});

app.delete('/api/leads/:id', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  db.leads = (db.leads || []).filter(l => l.id !== req.params.id);
  await saveDb(db);
  res.json({ message: 'Lead deleted successfully' });
});

// ================= BLOGS ROUTES =================
app.get('/api/blogs', async (req, res) => {
  const db = await getDb();
  res.json(db.blogs || []);
});

app.get('/api/blogs/:idOrSlug', async (req, res) => {
  const db = await getDb();
  const { idOrSlug } = req.params;
  const blog = (db.blogs || []).find(b => b.id === idOrSlug || b.slug === idOrSlug);
  if (!blog) {
    return res.status(404).json({ error: 'Article not found.' });
  }
  res.json(blog);
});

app.post('/api/blogs', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  const newBlog = {
    id: `blog-${Date.now()}`,
    slug: (req.body.title || 'post').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    createdAt: new Date().toISOString(),
    ...req.body
  };
  db.blogs = db.blogs || [];
  db.blogs.unshift(newBlog);
  await saveDb(db);
  res.status(201).json({ message: 'Article created successfully', blog: newBlog });
});

app.put('/api/blogs/:id', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  const idx = (db.blogs || []).findIndex(b => b.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Article not found.' });
  }
  db.blogs[idx] = { ...db.blogs[idx], ...req.body, updatedAt: new Date().toISOString() };
  await saveDb(db);
  res.json({ message: 'Article updated successfully', blog: db.blogs[idx] });
});

app.delete('/api/blogs/:id', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  db.blogs = (db.blogs || []).filter(b => b.id !== req.params.id);
  await saveDb(db);
  res.json({ message: 'Article deleted successfully' });
});

// ================= TESTIMONIALS ROUTES =================
app.get('/api/testimonials', async (req, res) => {
  const db = await getDb();
  res.json(db.testimonials || []);
});

app.post('/api/testimonials', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  const newTestimonial = {
    id: `test-${Date.now()}`,
    ...req.body
  };
  db.testimonials = db.testimonials || [];
  db.testimonials.unshift(newTestimonial);
  await saveDb(db);
  res.status(201).json({ message: 'Testimonial added', testimonial: newTestimonial });
});

app.delete('/api/testimonials/:id', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  db.testimonials = (db.testimonials || []).filter(t => t.id !== req.params.id);
  await saveDb(db);
  res.json({ message: 'Testimonial deleted' });
});

// ================= FAQS ROUTES =================
app.get('/api/faqs', async (req, res) => {
  const db = await getDb();
  res.json(db.faqs || []);
});

app.post('/api/faqs', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  const newFaq = {
    id: `faq-${Date.now()}`,
    ...req.body
  };
  db.faqs = db.faqs || [];
  db.faqs.push(newFaq);
  await saveDb(db);
  res.status(201).json({ message: 'FAQ added', faq: newFaq });
});

app.delete('/api/faqs/:id', authenticateToken, async (req, res) => {
  const db = await getDb(true);
  db.faqs = (db.faqs || []).filter(f => f.id !== req.params.id);
  await saveDb(db);
  res.json({ message: 'FAQ deleted' });
});

// ================= STATS / DASHBOARD METRICS =================
app.get('/api/admin/metrics', authenticateToken, async (req, res) => {
  const db = await getDb();
  const totalProjects = (db.projects || []).length;
  const totalLeads = (db.leads || []).length;
  const newLeads = (db.leads || []).filter(l => l.status === 'New').length;
  const totalBlogs = (db.blogs || []).length;
  const totalUpdates = (db.progressUpdates || []).length;

  res.json({
    totalProjects,
    totalLeads,
    newLeads,
    totalBlogs,
    totalUpdates,
    storageMode: isSupabaseEnabled() ? 'supabase' : 'local',
    recentLeads: (db.leads || []).slice(0, 5)
  });
});

// ================= DYNAMIC SITEMAP.XML GENERATOR =================
app.get('/sitemap.xml', async (req, res) => {
  const db = await getDb();
  const baseUrl = 'https://iknproperties.com';
  const today = new Date().toISOString().split('T')[0];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/about</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/projects</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/services</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/project-progress</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/blogs</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/contact</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/faq</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
`;

  // Dynamic project pages
  (db.projects || []).forEach(p => {
    xml += `  <url>
    <loc>${baseUrl}/projects/${p.slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
`;
  });

  // Dynamic blog articles
  (db.blogs || []).forEach(b => {
    xml += `  <url>
    <loc>${baseUrl}/blogs/${b.slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
`;
  });

  xml += `</urlset>`;

  res.header('Content-Type', 'application/xml');
  res.send(xml);
});

// Serve Public & Dist directories
const PUBLIC_DIR = path.join(__dirname, '../public');
if (fs.existsSync(PUBLIC_DIR)) {
  app.use(express.static(PUBLIC_DIR));
}

// Serve Frontend in Production (dist directory)
const DIST_DIR = path.join(__dirname, '../dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.url.startsWith('/api/') || req.url.startsWith('/uploads/') || req.url === '/sitemap.xml') {
      return next();
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

// Start Server
app.listen(PORT, () => {
  console.log(`IKN Properties Server running smoothly on http://localhost:${PORT}`);
  console.log(`Storage Mode: ${isSupabaseEnabled() ? 'Supabase (Persistent Cloud DB & Storage)' : 'Local JSON Fallback (db.json)'}`);
  initDb().catch((err) => console.error('Initial DB setup warning:', err.message));
});
