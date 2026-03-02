# Neo4j Knowledge Graph Setup

## Quick Start with Docker

### 1. Start Neo4j Container
```bash
docker run -d \
  --name neo4j \
  -p 7474:7474 -p 7687:7687 \
  -e NEO4J_AUTH=neo4j/password \
  neo4j:latest
```

### 2. Install Python Driver
```bash
pip install neo4j==5.14.0
```

### 3. Load Data into Neo4j
```bash
python knowledge_graph.py
```

### 4. Run Agent with Neo4j
```bash
python poc_agent_neo4j.py
```

---

## Access Neo4j Browser

Open: **http://localhost:7474**

Login:
- Username: `neo4j`
- Password: `password`

---

## Knowledge Graph Schema

### Nodes
- **Customer**: `{id, name, service_plan, location}`
- **Tower**: `{id, location, status}`
- **Call**: `{id, timestamp, duration, status}`
- **Ticket**: `{id, timestamp, issue, status}`

### Relationships
- `(Customer)-[:MADE_CALL]->(Call)`
- `(Call)-[:CONNECTED_VIA]->(Tower)`
- `(Customer)-[:REPORTED]->(Ticket)`

---

## Example Cypher Queries

### Find Anomalous Towers
```cypher
MATCH (t:Tower)<-[:CONNECTED_VIA]-(call:Call)
WITH t, 
     count(call) as total_calls,
     sum(CASE WHEN call.status = 'Failed' THEN 1 ELSE 0 END) as failed_calls
WHERE total_calls > 0
WITH t, toFloat(failed_calls) / total_calls as failure_rate
WHERE failure_rate > 0.3
RETURN t.id, failure_rate
ORDER BY failure_rate DESC
```

### Find Affected Customers
```cypher
MATCH (t:Tower {id: 'TOWER_05'})<-[:CONNECTED_VIA]-(call:Call)<-[:MADE_CALL]-(c:Customer)
WHERE call.status = 'Failed'
RETURN c.name, count(call) as failed_calls
```

### Customer Network Pattern
```cypher
MATCH (c:Customer {id: 'CUST_001'})-[:MADE_CALL]->(call:Call)-[:CONNECTED_VIA]->(t:Tower)
RETURN t.id, count(call) as usage
ORDER BY usage DESC
```

---

## AWS Deployment

### Option 1: Neo4j AuraDB (Managed)
```python
kg = TelecomKnowledgeGraph(
    uri="neo4j+s://xxxxx.databases.neo4j.io",
    user="neo4j",
    password="your-password"
)
```

### Option 2: EC2 Self-Hosted
```bash
# Install Neo4j on EC2
wget -O - https://debian.neo4j.com/neotechnology.gpg.key | sudo apt-key add -
echo 'deb https://debian.neo4j.com stable latest' | sudo tee /etc/apt/sources.list.d/neo4j.list
sudo apt update
sudo apt install neo4j

# Configure
sudo systemctl enable neo4j
sudo systemctl start neo4j
```

---

## Environment Variables

Create `.env`:
```
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password
```

Update `knowledge_graph.py`:
```python
from dotenv import load_dotenv
load_dotenv()

kg = TelecomKnowledgeGraph(
    uri=os.getenv('NEO4J_URI'),
    user=os.getenv('NEO4J_USER'),
    password=os.getenv('NEO4J_PASSWORD')
)
```

---

## Benefits of Knowledge Graph

✅ **Complex Relationships**: Model tower-customer-call connections
✅ **Fast Queries**: Graph traversal for impact analysis
✅ **Pattern Detection**: Identify network usage patterns
✅ **Root Cause Analysis**: Trace issues through relationships
✅ **Scalable**: Handle millions of nodes and relationships

---

## Cost Estimates

**Neo4j AuraDB Free Tier**: Free (limited)
**Neo4j AuraDB Professional**: ~$65/month
**EC2 Self-Hosted (t3.medium)**: ~$30/month
