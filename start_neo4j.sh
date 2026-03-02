#!/bin/bash

echo "🚀 Starting Telecom AI with Neo4j Knowledge Graph"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Start Neo4j
echo "📊 Starting Neo4j database..."
docker run -d \
  --name telecom-neo4j \
  -p 7474:7474 -p 7687:7687 \
  -e NEO4J_AUTH=neo4j/password \
  neo4j:latest

echo "⏳ Waiting for Neo4j to start (15 seconds)..."
sleep 15

# Load data
echo "📥 Loading data into Neo4j..."
python3 knowledge_graph.py

echo ""
echo "✅ Setup complete!"
echo ""
echo "🌐 Neo4j Browser: http://localhost:7474"
echo "   Username: neo4j"
echo "   Password: password"
echo ""
echo "🤖 Run the AI agent:"
echo "   python3 poc_agent_neo4j.py"
