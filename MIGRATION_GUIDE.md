# Migration from OpenAI to AWS Bedrock Claude

## Changes Made

### 1. Dependencies
**Before:**
```python
from openai import OpenAI
```

**After:**
```python
import boto3
bedrock_client = boto3.client('bedrock-runtime', region_name='us-east-1')
```

### 2. API Calls
**Before (OpenAI):**
```python
client = OpenAI()
response = client.chat.completions.create(
    model="gpt-4.1-mini",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": prompt}
    ]
)
result = response.choices[0].message.content
```

**After (AWS Bedrock Claude):**
```python
response = bedrock_client.invoke_model(
    modelId='anthropic.claude-3-5-sonnet-20250106-v1:0',
    body=json.dumps({
        'anthropic_version': 'bedrock-2023-05-31',
        'max_tokens': 1000,
        'messages': [{
            'role': 'user',
            'content': prompt
        }]
    }),
    contentType='application/json'
)
response_body = json.loads(response['body'].read())
result = response_body['content'][0]['text']
```

### 3. Requirements
**Before:**
```
openai==1.3.0
```

**After:**
```
boto3==1.34.0
```

### 4. Authentication
**Before:**
- Required `OPENAI_API_KEY` environment variable
- API key management needed

**After:**
- Uses AWS IAM roles (EC2, Lambda, ECS)
- No API keys in code
- More secure for production

## Benefits of Claude via Bedrock

✅ **Cost-effective**: ~70% cheaper than GPT-4
✅ **Secure**: IAM role-based authentication
✅ **Compliant**: Data stays in AWS infrastructure
✅ **Performance**: Similar quality to GPT-4
✅ **No rate limits**: Enterprise-grade availability

## Setup Checklist

- [ ] Install boto3: `pip install boto3`
- [ ] Configure AWS credentials: `aws configure`
- [ ] Enable Bedrock model access in AWS Console
- [ ] Attach IAM policy for Bedrock access
- [ ] Update code to use bedrock_client
- [ ] Test with sample query

## Quick Test

```python
import boto3
import json

bedrock = boto3.client('bedrock-runtime', region_name='us-east-1')

response = bedrock.invoke_model(
    modelId='anthropic.claude-3-5-sonnet-20250106-v1:0',
    body=json.dumps({
        'anthropic_version': 'bedrock-2023-05-31',
        'max_tokens': 100,
        'messages': [{'role': 'user', 'content': 'Hello!'}]
    })
)

result = json.loads(response['body'].read())
print(result['content'][0]['text'])
```

## Files Updated

1. `poc_agent.py` - Main agent logic
2. `api_server.py` - FastAPI backend
3. `requirements.txt` - Dependencies
4. `Telecommunication AI Project Proposal.md` - Documentation
5. `DEPLOYMENT_COMPLETE.md` - Deployment guide

## Additional Resources

- AWS Bedrock Setup: `AWS_BEDROCK_SETUP.md`
- IAM Policy: See `AWS_BEDROCK_SETUP.md`
- Pricing: https://aws.amazon.com/bedrock/pricing/
