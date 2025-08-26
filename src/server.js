// src/server.js
require('dotenv').config();
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/test';
const PORT = process.env.PORT || 3000;

let client;
let db;

// Simple async wrapper to catch route errors
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

async function start() {
  client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db(); // Use DB from URI or default
  console.log('Connected to MongoDB');

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  /**
   * GET /users/:id
   * - :id must be a valid MongoDB ObjectId
   * - Only return user if age > 21
   * - 404 if not found
   * - 400 on invalid ObjectId
   */
  app.get('/users/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Bonus: gracefully handle invalid ObjectId
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid user id format (expected ObjectId)' });
    }

    const _id = new ObjectId(id);
    const user = await db.collection('users').findOne({ _id, age: { $gt: 21 } });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Return the user's details in JSON format
    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      age: user.age,
    });
  }));

  // Global error handler
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  });

  const server = app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });

  // Graceful shutdown
  const shutdown = async () => {
    console.log('Shutting down...');
    server.close();
    try {
      await client.close();
    } catch (e) {
      console.error('Error closing MongoDB client:', e);
    } finally {
      process.exit(0);
    }
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((e) => {
  console.error('Failed to start server:', e);
  process.exit(1);
});
