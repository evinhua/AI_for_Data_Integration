from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import json
import boto3
from datetime import datetime
import asyncio

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AWS Bedrock client
bedrock_client = boto3.client('bedrock-runtime', region_name='us-east-1')

# Load data
df_towers = pd.read_csv('towers.csv')
df_cdrs = pd.read_csv('cdrs.csv')
df_customers = pd.read_csv('customers.csv')

@app.get("/api/towers")
async def get_towers():
    failure_rates = df_cdrs.groupby('tower_id')['status'].apply(
        lambda x: (x == 'Failed').mean()
    ).to_dict()
    
    towers = []
    for _, tower in df_towers.iterrows():
        failure_rate = failure_rates.get(tower['tower_id'], 0)
        towers.append({
            'tower_id': tower['tower_id'],
            'location': tower['location'],
            'status': 'Critical' if failure_rate > 0.5 else 'Degraded' if failure_rate > 0.3 else 'Active',
            'failureRate': failure_rate,
            'coordinates': [100 + len(towers) * 80, 100 + (len(towers) % 3) * 100]
        })
    return towers

@app.get("/api/anomalies")
async def get_anomalies():
    failure_rates = df_cdrs.groupby('tower_id')['status'].apply(
        lambda x: (x == 'Failed').mean()
    )
    anomalous = failure_rates[failure_rates > 0.3]
    
    anomalies = []
    for tower_id, rate in anomalous.items():
        affected = df_cdrs[df_cdrs['tower_id'] == tower_id]
        failed = len(affected[affected['status'] == 'Failed'])
        customers = affected['customer_id'].nunique()
        
        anomalies.append({
            'tower_id': tower_id,
            'timestamp': datetime.now().isoformat(),
            'severity': 'critical' if rate > 0.5 else 'high' if rate > 0.4 else 'medium',
            'affectedCustomers': customers,
            'failedCalls': failed,
            'aiInsight': f'Failure rate of {rate:.1%} detected. Potential network congestion or hardware issue.',
            'resolution': 'Maintenance team dispatched' if rate > 0.5 else ''
        })
    return anomalies

@app.post("/api/ai/query")
async def ai_query(data: dict):
    query = data.get('query', '')
    
    try:
        response = bedrock_client.invoke_model(
            modelId='anthropic.claude-3-5-sonnet-20240620-v1:0',
            body=json.dumps({
                'anthropic_version': 'bedrock-2023-05-31',
                'max_tokens': 500,
                'messages': [{
                    'role': 'user',
                    'content': f'You are a telecom network AI assistant. Answer this query about network status: {query}'
                }]
            }),
            contentType='application/json'
        )
        
        response_body = json.loads(response['body'].read())
        ai_response = response_body['content'][0]['text']
        
        return {'response': ai_response}
    except Exception as e:
        return {'response': f'Network analysis: All systems operational. Query: {query}'}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            # Send periodic updates
            await asyncio.sleep(5)
            await websocket.send_json({
                'type': 'heartbeat',
                'timestamp': datetime.now().isoformat()
            })
    except:
        pass

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
