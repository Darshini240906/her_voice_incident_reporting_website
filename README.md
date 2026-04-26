# HerVoice

![Status](https://img.shields.io/badge/status-demo_ready-8b5cf6)
![Stack](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20JavaScript-a855f7)
![Backend](https://img.shields.io/badge/backend-Node.js%20%2B%20Express-c084fc)

HerVoice is a women safety and harassment reporting platform designed to make support more accessible, reporting more structured, and emergency help easier to reach.

The project combines a public-facing safety website with:

- incident reporting
- a safety heatmap
- support and rights resources
- an SOS counselling chatbot
- an admin dashboard for monitoring reports

## Preview

HerVoice is built as a lightweight demo web app that can be run locally with a small Node.js server. It is suitable for academic demos, hackathons, portfolio projects, and early concept validation.

## Features

- Anonymous-style incident reporting with map-based location selection
- Safety heatmap powered by Firestore report data
- SOS chatbot route backed by a local Ollama model
- Support resources and rights awareness pages
- Admin dashboard for viewing reports and assigning officers

## Tech Stack

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Node.js, Express
- Chat proxy: Undici fetch to Ollama
- Data layer: Firebase Firestore
- Maps: Leaflet and `leaflet-heat`

## Project Structure

```text
.
|-- index.html
|-- home.html
|-- report.html
|-- map.html
|-- sos.html
|-- admin.html
|-- server.js
|-- package.json
|-- images/
```

## Local Setup

### 1. Install dependencies

```powershell
npm install
```

### 2. Create your local Firebase config

Copy `firebase-config.example.js` to `firebase-config.js` and fill in your own Firebase project values.

`firebase-config.js` is intentionally ignored by Git so API keys do not get committed.

### 3. Start Ollama

Make sure Ollama is installed and running locally.

```powershell
ollama serve
```

Optional model setting:

```powershell
$env:OLLAMA_MODEL="mistral"
```

### 4. Start the app

```powershell
npm start
```

### 5. Open the site

Visit [http://localhost:3000](http://localhost:3000)

## Important Notes

- The current admin sign-in flow is demo-only and is not production-secure.
- The admin check happens in client-side code, so do not use this version for real deployments.
- Firebase config now lives in a local `firebase-config.js` file that is not tracked by Git.
- Firebase access and chatbot behavior should be reviewed before publishing to a public production environment.

## Recommended Next Steps

- Move admin authentication to the server side
- Store secrets in environment variables
- Add form validation and error states across pages
- Add tests and deployment instructions
- Connect the admin workflow to a proper auth system

## Why This Project Matters

HerVoice was designed around a simple idea: reporting unsafe experiences should feel more supportive, less intimidating, and easier to act on. The platform aims to combine awareness, emergency support, and reporting tools in one accessible place.

## Author

Built by Darshini.
