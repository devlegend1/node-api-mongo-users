
# Node.js + MongoDB Users API

A minimal Express API that connects to MongoDB and returns a user if `age > 21`.

## Endpoints

- `GET /users/:id` → Returns the user document where `_id === :id` **and** `age > 21`.
  - `400` if `:id` is not a valid ObjectId
  - `404` if no matching user is found

## Quick Start

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment**

   Copy `.env.example` to `.env` and set your MongoDB URI.

   ```bash
   cp .env.example .env
   # Edit .env and set MONGODB_URI to your connection string
   ```

3. **Run the server**

   ```bash
   npm start
   # or with auto-reload:
   npm run dev
   ```

4. **Test**

   - Health: `GET http://localhost:3000/health`
   - Users:  `GET http://localhost:3000/users/<objectId>`

## MongoDB Notes

- This project uses the official MongoDB Node.js driver (no ORM).
- It queries the `users` collection in the database specified by `MONGODB_URI`.
- Ensure your `users` documents follow a structure like:

```json
{
  "_id": "ObjectId(...)",
  "name": "John Doe",
  "email": "johndoe@email.com",
  "age": 30
}
```

Only users with `age > 21` are returned.
