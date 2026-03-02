# Telecom AI Network Monitor - Frontend

Modern React dashboard for real-time network monitoring and AI-powered anomaly detection.

## Features

- **Interactive Network Topology**: D3.js force-directed graph showing tower connections
- **Real-time Anomaly Feed**: Live updates with severity indicators and AI insights
- **Impact Analytics**: Customer impact metrics and call status charts
- **AI Assistant**: Chat interface for querying network status
- **WebSocket Integration**: Real-time data streaming

## Quick Start

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

## Backend API Requirements

The frontend expects these endpoints:

```
GET  /api/towers          - List all towers with status
GET  /api/anomalies       - Recent anomalies
POST /api/ai/query        - AI assistant queries
WS   /ws                  - WebSocket for real-time updates
```

## Tech Stack

- React 18 + TypeScript
- Vite (build tool)
- D3.js (network visualization)
- Recharts (analytics charts)
- TailwindCSS (styling)
- Lucide React (icons)

## Project Structure

```
src/
├── components/
│   ├── NetworkTopology.tsx    # Interactive tower map
│   ├── AnomalyFeed.tsx        # Real-time alerts
│   ├── ImpactDashboard.tsx    # Metrics & charts
│   └── AIInsights.tsx         # AI chat interface
├── types/
│   └── index.ts               # TypeScript definitions
└── App.tsx                    # Main application
```

## Build for Production

```bash
npm run build
```

Deploy the `dist/` folder to any static hosting (S3, CloudFront, Netlify, Vercel).

## AWS Deployment

### S3 + CloudFront

```bash
# Build
npm run build

# Deploy to S3
aws s3 sync dist/ s3://telecom-ai-frontend --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id YOUR_DIST_ID \
  --paths "/*"
```

### Amplify Hosting

```bash
# Install Amplify CLI
npm install -g @aws-amplify/cli

# Initialize
amplify init

# Add hosting
amplify add hosting

# Deploy
amplify publish
```

## Environment Variables

Create `.env` for API configuration:

```
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```

## Screenshots

The dashboard features:
- Dark theme optimized for NOC environments
- Color-coded tower status (green/yellow/red)
- Pulsing animations for critical alerts
- Responsive grid layout
- Real-time data updates
