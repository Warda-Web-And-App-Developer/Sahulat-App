# Sahulat

Backend for **Sahulat**, built for the **FemHack 2026 (MWAD-F)** hackathon.

## About

This repository contains the Sahulat backend: a REST API with real-time support through Socket.IO.

## Features

- **Verified providers**: service providers are verified so users can trust who they are dealing with
- **Personal dashboard**: each user gets their own dashboard to manage their account and activity
- **Strong database**: reliable, structured data storage on MongoDB Atlas with Mongoose schemas
- **Secure authentication**: JWT-based login with passwords hashed using bcryptjs
- **Image uploads**: images handled with Multer and stored on Cloudinary
- **Real-time updates**: live events and notifications through Socket.IO
- **REST API**: clean, resource-based endpoints for the frontend

## Tech Stack

| Purpose | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express |
| Database | MongoDB Atlas with Mongoose |
| Authentication | JWT, bcryptjs |
| File uploads | Multer, Cloudinary |
| Real-time | Socket.IO |
| Deployment | Vercel |
