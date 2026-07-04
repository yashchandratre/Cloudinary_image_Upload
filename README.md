# Bulk Image Upload With React, Express, MongoDB and Cloudinary

This demo shows the same upload flow used in many e-commerce dashboards: users select multiple images in React, preview them, send them as `FormData` to Express, Multer validates and stores temporary files, Cloudinary receives the images, and MongoDB stores the returned asset metadata.

## Project Structure

```text
project/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   └── utils/
│   └── package.json
└── server/
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    └── server.js
```

## Features

- Select or drag and drop up to 20 images
- Validate JPG, JPEG, PNG and WEBP files
- Enforce 10 MB maximum size per image
- Preview images before upload
- Remove individual images or clear all
- Upload progress with `Uploading Image X of Y...`
- Toast notifications for success and errors
- Dark mode dashboard UI
- MongoDB-backed gallery
- Search, pagination, image preview modal, copy URL and delete

## Backend Setup

Install dependencies:

```bash
cd server
npm install
```

Create `server/.env` from `server/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bulk-image-upload

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start MongoDB locally, or use a MongoDB Atlas connection string for `MONGO_URI`.

Run the API:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`.

## Cloudinary Setup

1. Create or log into a Cloudinary account.
2. Open the Cloudinary dashboard.
3. Copy your cloud name, API key and API secret.
4. Paste them into `server/.env`.

Uploaded images are stored in the `bulk-image-upload-demo` Cloudinary folder.

## Frontend Setup

Install dependencies:

```bash
cd client
npm install
```

Create `client/.env` from `client/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

Run the React app:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`.

## API Endpoints

### Upload Images

```http
POST /api/images/upload
```

Form field:

```text
images
```

The backend uploads all files to Cloudinary with `Promise.all()` and saves these fields in MongoDB:

```js
{
  originalName: String,
  public_id: String,
  imageUrl: String,
  format: String,
  size: Number,
  uploadedAt: Date
}
```

### Get All Images

```http
GET /api/images?page=1&limit=12&search=shirt
```

### Delete Image

```http
DELETE /api/images/:id
```

This removes the asset from Cloudinary using `public_id`, then deletes the MongoDB record.

## Upload Flow

```text
Select Images
      ↓
Preview Images
      ↓
Create FormData
      ↓
Axios Request
      ↓
Express API
      ↓
Multer Validation
      ↓
Cloudinary Upload
      ↓
MongoDB Save
      ↓
Success Response
      ↓
Gallery Update
```

## Notes

- Keep `server/.env` private because it contains Cloudinary secrets.
- The frontend performs validation for fast feedback, and the backend repeats validation for security.
- Temporary files are deleted after Cloudinary upload or after upload errors.
