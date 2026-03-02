# Telecom AI - Complete Deployment Guide

## Architecture

```
┌─────────────────┐      ┌──────────────────┐      ┌─────────────────┐
│  React Frontend │─────▶│  FastAPI Backend │─────▶│  OpenAI GPT-4   │
│  (Port 3000)    │      │  (Port 8000)     │      │                 │
└─────────────────┘      └──────────────────┘      └─────────────────┘
         │                        │
         │                        ▼
         │               ┌─────────────────┐
         └──────────────▶│  CSV Data Store │
                         └─────────────────┘
```

## Quick Start (Local Development)

### 1. Backend Setup
```bash
cd AI_for_Data_Integration

# Install dependencies
pip install -r requirements.txt

# Configure AWS credentials (for Bedrock access)
aws configure

# Generate mock data
python generate_mock_data.py

# Start API server
python api_server.py
```

**Note:** Ensure you have AWS Bedrock model access enabled for Claude 3.5 Sonnet. See `AWS_BEDROCK_SETUP.md` for details.

### 2. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Visit: http://localhost:3000

## AWS Deployment

### Option 1: Simple EC2 Deployment

**Launch EC2 instance (t3.medium)**

```bash
# SSH into instance
ssh -i key.pem ubuntu@<instance-ip>

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs python3-pip nginx

# Clone and setup backend
git clone <repo> && cd AI_for_Data_Integration
pip3 install -r requirements.txt
python3 generate_mock_data.py

# Configure AWS credentials for Bedrock
aws configure

# Setup backend as service
sudo tee /etc/systemd/system/telecom-api.service << EOF
[Unit]
Description=Telecom AI API
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu/AI_for_Data_Integration
ExecStart=/usr/bin/python3 api_server.py
Restart=always

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl enable telecom-api
sudo systemctl start telecom-api

# Build and deploy frontend
cd frontend
npm install
npm run build

# Configure Nginx
sudo tee /etc/nginx/sites-available/telecom-ai << EOF
server {
    listen 80;
    server_name _;
    
    location / {
        root /home/ubuntu/AI_for_Data_Integration/frontend/dist;
        try_files \$uri /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:8000;
    }
    
    location /ws {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/telecom-ai /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

Access: http://<instance-ip>

### Option 2: Serverless (S3 + Lambda + API Gateway)

**Frontend on S3 + CloudFront:**
```bash
cd frontend
npm run build

aws s3 mb s3://telecom-ai-frontend
aws s3 sync dist/ s3://telecom-ai-frontend --acl public-read

# Create CloudFront distribution
aws cloudfront create-distribution \
  --origin-domain-name telecom-ai-frontend.s3.amazonaws.com
```

**Backend on Lambda:**
```bash
# Package Lambda
pip install -t lambda_package fastapi mangum pandas
cp api_server.py lambda_package/
cd lambda_package && zip -r ../lambda.zip .

# Deploy
aws lambda create-function \
  --function-name telecom-ai-api \
  --runtime python3.11 \
  --handler api_server.handler \
  --zip-file fileb://lambda.zip \
  --role <lambda-role-arn>
```

### Option 3: Container (ECS Fargate)

**Backend Dockerfile:**
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY . .
RUN pip install fastapi uvicorn pandas openai websockets
CMD ["python", "api_server.py"]
```

**Deploy:**
```bash
# Build and push
docker build -t telecom-ai-backend .
aws ecr create-repository --repository-name telecom-ai-backend
docker tag telecom-ai-backend:latest <account>.dkr.ecr.us-east-1.amazonaws.com/telecom-ai-backend
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/telecom-ai-backend

# Create ECS service
aws ecs create-cluster --cluster-name telecom-ai
# Create task definition and service via console or CLI
```

## Environment Variables

**Backend:**
- No API keys needed! Uses AWS IAM roles for Bedrock access
- Ensure EC2 instance has IAM role with Bedrock permissions

**Frontend (.env):**
```
VITE_API_URL=http://your-api-url
VITE_WS_URL=ws://your-api-url
```

## Features

### Frontend
- ✅ Interactive network topology with D3.js force-directed graph
- ✅ Real-time anomaly feed with severity indicators
- ✅ Customer impact analytics dashboard
- ✅ AI chat assistant for network queries
- ✅ WebSocket support for live updates
- ✅ Dark theme optimized for NOC environments

### Backend
- ✅ RESTful API with FastAPI
- ✅ WebSocket support for real-time updates
- ✅ CSV data integration
- ✅ Anomaly detection algorithms
- ✅ AWS Bedrock integration with Claude 3.5 Sonnet
- ✅ IAM role-based authentication (no API keys needed)

## Cost Estimates

**EC2 (t3.medium):** ~$30/month
**S3 + CloudFront:** ~$5-15/month
**Lambda + API Gateway:** ~$10-20/month
**ECS Fargate:** ~$40-60/month

## Next Steps

1. **Add Neo4j Knowledge Graph** for production-scale data
2. **Implement authentication** (AWS Cognito, Auth0)
3. **Add monitoring** (CloudWatch, Datadog)
4. **Setup CI/CD** (GitHub Actions, AWS CodePipeline)
5. **Enable HTTPS** (ACM certificates)
6. **Add caching** (Redis, ElastiCache)
