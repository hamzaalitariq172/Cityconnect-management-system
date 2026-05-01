# CityConnect Smart System - Free Deployment Guide

## Overview
Deploy your MERN stack application for FREE using:
- **Frontend**: Netlify (free)
- **Backend**: Render.com (free tier)
- **Database**: MongoDB Atlas (free tier)

---

## Step 1: Set up MongoDB Atlas

1. Go to https://www.mongodb.com/atlas
2. Sign up for a free account
3. Create a **Shared Cluster** (M0 Free tier)
4. **Security Setup**:
   - **Network Access**: Add IP address `0.0.0.0/0` (allows access from anywhere)
   - **Database Access**: Create a user with password
5. Click **Connect → Connect your application**
6. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@cluster.mongodb.net/complaint_db?retryWrites=true&w=majority
   ```

---

## Step 2: Prepare Backend for Production

### 2.1 Update server/index.js

The server needs to serve the frontend build in production:

```javascript
// Add this BEFORE the error handler, AFTER all API routes:
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../client/build', 'index.html'));
  });
}
```

### 2.2 Create Start Script

Make sure `package.json` has:
```json
{
  "scripts": {
    "start": "node server/index.js",
    "server": "nodemon server/index.js",
    "client": "npm start --prefix client",
    "build": "cd client && npm run build",
    "dev": "concurrently \"npm run server\" \"npm run client\""
  }
}
```

### 2.3 Create server/.env for Production

Create `server/.env` with:
```
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/complaint_db
JWT_SECRET=your_super_secure_random_string_here
PORT=5000
NODE_ENV=production
CLIENT_URL=https://your-app.netlify.app
MAX_FILE_SIZE=5242880
```

**Generate JWT_SECRET** by running in terminal:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Step 3: Deploy Backend to Render.com (FREE)

1. Go to https://render.com and sign up (free)
2. Click **New + → Web Service**
3. Connect your GitHub repository (push your code to GitHub first)
4. Configure:
   - **Name**: cityconnect-backend
   - **Environment**: Node
   - **Build Command**: `cd server && npm install`
   - **Start Command**: `cd server && node index.js`
   - **Plan**: Free

5. Add **Environment Variables**:
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = your random secret
   - `NODE_ENV` = `production`
   - `CLIENT_URL` = (will fill later after frontend deploy)
   - `MAX_FILE_SIZE` = `5242880`

6. Click **Create Web Service**
7. Wait for deployment (5-10 minutes)
8. Copy the URL: `https://cityconnect-backend.onrender.com`

---

## Step 4: Deploy Frontend to Netlify (FREE)

### 4.1 Update client/.env for Production

Create `client/.env.production`:
```
REACT_APP_API_URL=https://cityconnect-backend.onrender.com/api
```

### 4.2 Deploy to Netlify

1. Go to https://www.netlify.com and sign up (free)
2. Click **Add new site → Import from Git**
3. Connect your GitHub repository
4. Configure:
   - **Base directory**: `client`
   - **Build command**: `npm run build`
   - **Publish directory**: `build`
   - **Node version**: 18 (or latest LTS)

5. Add **Environment Variables**:
   - `REACT_APP_API_URL` = `https://cityconnect-backend.onrender.com/api`

6. Click **Deploy site**
7. Wait for build (3-5 minutes)
8. Your site will be live at: `https://random-name.netlify.app`

### 4.3 Customize Site Name (Optional)
- Go to **Site settings → Change site name**
- Choose: `cityconnect-smart.netlify.app`

---

## Step 5: Update Backend with Frontend URL

1. Go back to Render.com dashboard
2. Click on your backend service
3. Go to **Environment → Add Environment Variable**
4. Update `CLIENT_URL` = `https://cityconnect-smart.netlify.app` (your Netlify URL)
5. Click **Save Changes** and **Manual Deploy**

---

## Step 6: Push Code to GitHub

```bash
# Initialize git (if not done)
cd "H:\CityConnectSmart System"
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: CityConnect Smart System"

# Create GitHub repo at https://github.com/new
# Then push:
git remote add origin https://github.com/yourusername/cityconnect-smart.git
git branch -M main
git push -u origin main
```

---

## Step 7: Test Your Deployed App

1. Visit your Netlify URL: `https://cityconnect-smart.netlify.app`
2. Register a new user
3. Submit a complaint with location and image
4. Test admin login and complaint management

---

## Free Tier Limitations

| Service | Limitation |
|---------|-------------|
| MongoDB Atlas | 512 MB storage |
| Render.com | Sleeps after 15 min inactivity (spin up delay) |
| Netlify | 100 GB bandwidth/month |

---

## Troubleshooting

### Backend not connecting to MongoDB?
- Check `MONGODB_URI` in Render environment variables
- Make sure IP access is `0.0.0.0/0` in Atlas

### CORS errors?
- Verify `CLIENT_URL` is set correctly in Render
- Check that frontend URL doesn't have trailing slash

### Images not uploading?
- Render's free tier has ephemeral filesystem (files deleted on restart)
- For production, use **Cloudinary** or **AWS S3** for image storage

### To fix image uploads permanently:

1. Sign up at https://cloudinary.com (free: 25 GB)
2. Install: `npm install cloudinary`
3. Update complaint controller to use Cloudinary instead of local storage

---

## Optional: Upgrade Image Storage to Cloudinary

Create `server/utils/cloudinary.js`:
```javascript
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

module.exports = cloudinary;
```

Then update your complaint routes to upload directly to Cloudinary.

---

## Quick Checklist

- [ ] MongoDB Atlas cluster created
- [ ] Backend deployed to Render.com
- [ ] Frontend deployed to Netlify
- [ ] Environment variables set in both services
- [ ] Code pushed to GitHub
- [ ] App tested and working

---

## Cost Summary

| Service | Cost |
|---------|------|
| MongoDB Atlas | FREE (512 MB) |
| Render.com | FREE (with sleep) |
| Netlify | FREE (100 GB/month) |
| **Total** | **$0/month** |

---

## Need Help?

1. Check Render logs: Dashboard → Backend service → Logs
2. Check Netlify logs: Dashboard → Deploys → Deploy log
3. MongoDB Atlas: Check Network Access and Database Access settings

---

**Your app is now live! Share your Netlify URL with users.**
