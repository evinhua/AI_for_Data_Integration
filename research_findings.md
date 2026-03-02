# Research Findings: Telecom AI Project

## 1. Potential Datasets (Open Source / Mock)
- **CDR (Call Detail Records):** Kaggle has several "Telco Churn" and "CDR" datasets. Key fields: `Caller_ID`, `Receiver_ID`, `Duration`, `Timestamp`, `Location`, `Service_Type`.
- **Customer Profiles:** Demographic data, tenure, contract type, monthly charges.
- **Network Logs:** Signal strength, handover success/failure, cell tower IDs.
- **Customer Support Logs:** Textual data from support tickets (can be mocked or derived from open support datasets).

## 2. Knowledge Graph (KG) Entities & Relationships
- **Entities:** `Customer`, `CellTower`, `ServicePlan`, `CallRecord`, `SupportTicket`, `Device`.
- **Relationships:**
  - `Customer` --[SUBSCRIBED_TO]--> `ServicePlan`
  - `Customer` --[MADE_CALL]--> `CallRecord`
  - `CallRecord` --[CONNECTED_VIA]--> `CellTower`
  - `Customer` --[REPORTED]--> `SupportTicket`
  - `SupportTicket` --[RELATES_TO]--> `CellTower` (e.g., if a tower is down)

## 3. AI Agent Frameworks & Architectures
- **Multi-Agent Systems (MAS):**
  - **Data Ingestion Agent:** Processes raw CSV/JSON logs into KG triples.
  - **Reasoning Agent:** Queries the KG (e.g., Cypher for Neo4j or SPARQL) to find patterns (e.g., "Which customers are affected by this tower failure?").
  - **Communication Agent:** Interacts with the user, translates NL to KG queries.
- **Tools:** LangChain/LangGraph, Neo4j, LLMs (GPT-4o/Gemini), MCP (Model Context Protocol) for tool integration.

## 4. Proposed Use Case for PoC
**Proactive Network Issue Resolution:**
1. Detect a spike in failed calls from a specific `CellTower` in the KG.
2. Agent identifies affected `Customers` connected to that tower.
3. Agent checks `SupportTickets` for similar complaints.
4. Agent drafts a personalized notification or offers a temporary data credit.
