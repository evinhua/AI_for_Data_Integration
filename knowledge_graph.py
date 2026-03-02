from neo4j import GraphDatabase
import pandas as pd
import os

class TelecomKnowledgeGraph:
    def __init__(self, uri="bolt://localhost:7687", user="neo4j", password="password"):
        self.driver = GraphDatabase.driver(uri, auth=(user, password))
    
    def close(self):
        self.driver.close()
    
    def clear_database(self):
        with self.driver.session() as session:
            session.run("MATCH (n) DETACH DELETE n")
    
    def load_data(self):
        """Load CSV data into Neo4j knowledge graph"""
        df_customers = pd.read_csv('customers.csv')
        df_towers = pd.read_csv('towers.csv')
        df_cdrs = pd.read_csv('cdrs.csv')
        df_tickets = pd.read_csv('tickets.csv')
        
        with self.driver.session() as session:
            # Create Customers
            for _, row in df_customers.iterrows():
                session.run("""
                    CREATE (c:Customer {
                        id: $id,
                        name: $name,
                        service_plan: $plan,
                        location: $location
                    })
                """, id=row['customer_id'], name=row['name'], 
                     plan=row['service_plan'], location=row['location'])
            
            # Create Towers
            for _, row in df_towers.iterrows():
                session.run("""
                    CREATE (t:Tower {
                        id: $id,
                        location: $location,
                        status: $status
                    })
                """, id=row['tower_id'], location=row['location'], status=row['status'])
            
            # Create Call Records and relationships
            for _, row in df_cdrs.iterrows():
                session.run("""
                    MATCH (c:Customer {id: $customer_id})
                    MATCH (t:Tower {id: $tower_id})
                    CREATE (call:Call {
                        id: $call_id,
                        timestamp: $timestamp,
                        duration: $duration,
                        status: $status
                    })
                    CREATE (c)-[:MADE_CALL]->(call)
                    CREATE (call)-[:CONNECTED_VIA]->(t)
                """, customer_id=row['customer_id'], tower_id=row['tower_id'],
                     call_id=row['call_id'], timestamp=row['timestamp'],
                     duration=row['duration'], status=row['status'])
            
            # Create Support Tickets
            for _, row in df_tickets.iterrows():
                session.run("""
                    MATCH (c:Customer {id: $customer_id})
                    CREATE (ticket:Ticket {
                        id: $ticket_id,
                        timestamp: $timestamp,
                        issue: $issue,
                        status: $status
                    })
                    CREATE (c)-[:REPORTED]->(ticket)
                """, customer_id=row['customer_id'], ticket_id=row['ticket_id'],
                     timestamp=row['timestamp'], issue=row['issue_description'],
                     status=row['status'])
    
    def find_anomalous_towers(self, failure_threshold=0.3):
        """Find towers with high failure rates"""
        with self.driver.session() as session:
            result = session.run("""
                MATCH (t:Tower)<-[:CONNECTED_VIA]-(call:Call)
                WITH t, 
                     count(call) as total_calls,
                     sum(CASE WHEN call.status = 'Failed' THEN 1 ELSE 0 END) as failed_calls
                WHERE total_calls > 0
                WITH t, failed_calls, total_calls, 
                     toFloat(failed_calls) / total_calls as failure_rate
                WHERE failure_rate > $threshold
                RETURN t.id as tower_id, failure_rate, failed_calls, total_calls
                ORDER BY failure_rate DESC
            """, threshold=failure_threshold)
            return [dict(record) for record in result]
    
    def analyze_tower_impact(self, tower_id):
        """Analyze impact of a specific tower's issues"""
        with self.driver.session() as session:
            result = session.run("""
                MATCH (t:Tower {id: $tower_id})<-[:CONNECTED_VIA]-(call:Call)<-[:MADE_CALL]-(c:Customer)
                WHERE call.status = 'Failed'
                WITH c, count(call) as failed_calls
                OPTIONAL MATCH (c)-[:REPORTED]->(ticket:Ticket)
                RETURN c.id as customer_id, c.name as customer_name, 
                       failed_calls, collect(ticket.issue) as tickets
            """, tower_id=tower_id)
            return [dict(record) for record in result]
    
    def get_customer_network_pattern(self, customer_id):
        """Get customer's network usage pattern"""
        with self.driver.session() as session:
            result = session.run("""
                MATCH (c:Customer {id: $customer_id})-[:MADE_CALL]->(call:Call)-[:CONNECTED_VIA]->(t:Tower)
                RETURN t.id as tower_id, t.location as location,
                       count(call) as call_count,
                       sum(CASE WHEN call.status = 'Failed' THEN 1 ELSE 0 END) as failures
                ORDER BY call_count DESC
            """, customer_id=customer_id)
            return [dict(record) for record in result]

if __name__ == "__main__":
    # Initialize and load data
    kg = TelecomKnowledgeGraph()
    
    print("Clearing existing data...")
    kg.clear_database()
    
    print("Loading data into Neo4j...")
    kg.load_data()
    
    print("\nFinding anomalous towers...")
    anomalies = kg.find_anomalous_towers()
    for anomaly in anomalies:
        print(f"Tower {anomaly['tower_id']}: {anomaly['failure_rate']:.2%} failure rate")
        
        print(f"\nAnalyzing impact for {anomaly['tower_id']}...")
        impact = kg.analyze_tower_impact(anomaly['tower_id'])
        print(f"Affected customers: {len(impact)}")
    
    kg.close()
    print("\nKnowledge graph loaded successfully!")
