# AWS IAM Policy for Telecom AI Project

This policy grants the necessary permissions for the Telecom AI application to use AWS Bedrock with Claude.

## IAM Policy JSON

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel"
      ],
      "Resource": [
        "arn:aws:bedrock:*::foundation-model/anthropic.claude-3-5-sonnet-20250106-v1:0"
      ]
    }
  ]
}
```

## Setup Instructions

### Option 1: EC2 Instance Role

```bash
# Create IAM role
aws iam create-role \
  --role-name TelecomAI-EC2-Role \
  --assume-role-policy-document '{
    "Version": "2012-10-17",
    "Statement": [{
      "Effect": "Allow",
      "Principal": {"Service": "ec2.amazonaws.com"},
      "Action": "sts:AssumeRole"
    }]
  }'

# Create and attach policy
aws iam put-role-policy \
  --role-name TelecomAI-EC2-Role \
  --policy-name BedrockAccess \
  --policy-document file://bedrock-policy.json

# Create instance profile
aws iam create-instance-profile \
  --instance-profile-name TelecomAI-EC2-Profile

# Add role to instance profile
aws iam add-role-to-instance-profile \
  --instance-profile-name TelecomAI-EC2-Profile \
  --role-name TelecomAI-EC2-Role

# Attach to EC2 instance
aws ec2 associate-iam-instance-profile \
  --instance-id i-xxxxx \
  --iam-instance-profile Name=TelecomAI-EC2-Profile
```

### Option 2: Lambda Execution Role

```bash
# Create Lambda role
aws iam create-role \
  --role-name TelecomAI-Lambda-Role \
  --assume-role-policy-document '{
    "Version": "2012-10-17",
    "Statement": [{
      "Effect": "Allow",
      "Principal": {"Service": "lambda.amazonaws.com"},
      "Action": "sts:AssumeRole"
    }]
  }'

# Attach Bedrock policy
aws iam put-role-policy \
  --role-name TelecomAI-Lambda-Role \
  --policy-name BedrockAccess \
  --policy-document file://bedrock-policy.json

# Attach basic Lambda execution policy
aws iam attach-role-policy \
  --role-name TelecomAI-Lambda-Role \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
```

### Option 3: Local Development (AWS CLI Credentials)

```bash
# Configure AWS credentials
aws configure

# Test Bedrock access
aws bedrock-runtime invoke-model \
  --model-id anthropic.claude-3-5-sonnet-20250106-v1:0 \
  --body '{"anthropic_version":"bedrock-2023-05-31","max_tokens":100,"messages":[{"role":"user","content":"Hello"}]}' \
  --cli-binary-format raw-in-base64-out \
  output.json
```

## Enable Bedrock Model Access

Before using Claude, you must enable model access in AWS Console:

1. Go to AWS Bedrock Console
2. Navigate to "Model access" in the left sidebar
3. Click "Manage model access"
4. Select "Claude 3.5 Sonnet"
5. Click "Request model access"
6. Wait for approval (usually instant for Claude models)

## Region Availability

Claude 3.5 Sonnet is available in:
- us-east-1 (N. Virginia)
- us-west-2 (Oregon)
- eu-west-1 (Ireland)
- ap-southeast-1 (Singapore)

Update `region_name='us-east-1'` in the code if using a different region.

## Cost Considerations

**Claude 3.5 Sonnet Pricing (as of 2026):**
- Input: $3.00 per million tokens
- Output: $15.00 per million tokens

**Estimated costs for Telecom AI:**
- ~100 tokens per anomaly analysis
- ~500 tokens per AI query
- Approximately $0.01-0.05 per analysis

Much more cost-effective than GPT-4 for production use.
