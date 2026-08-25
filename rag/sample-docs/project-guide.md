# Project Setup Guide

## Installation

To install the project, clone the repository and run `npm install` in the root directory. This will install all required dependencies listed in package.json. Make sure you have Node.js version 18 or higher installed on your machine before proceeding. You can check your Node version by running `node -v` in your terminal.

## Configuration

After installation, create a `.env` file in the project root. This file should contain your database connection string, API keys, and any other environment-specific settings. Never commit this file to version control — it's already included in `.gitignore` by default. A typical `.env` file includes `DATABASE_URL`, `API_KEY`, and `PORT`.

## Running the Server

Once configured, start the development server with `npm run dev`. This launches the application in watch mode, automatically restarting when you make changes to source files. For production, use `npm run build` followed by `npm start` instead, which compiles TypeScript to JavaScript first for better performance.

## API Authentication

All API requests must include a valid Bearer token in the Authorization header. Tokens are issued when a user logs in via the `/auth/login` endpoint and expire after 24 hours. To refresh an expired token, send a POST request to `/auth/refresh` with the existing refresh token in the request body.

## Troubleshooting

If you encounter a "port already in use" error, another process is likely using the same port. You can find and kill that process, or change the `PORT` value in your `.env` file. If the database connection fails, double check that your `DATABASE_URL` is correctly formatted and that the database server is actually running and reachable from your machine.
