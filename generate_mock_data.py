import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

# Parameters
num_customers = 100
num_towers = 10
num_calls = 500
num_tickets = 20

# Generate Customers
customers = []
for i in range(num_customers):
    customers.append({
        'customer_id': f'CUST_{i:03d}',
        'name': f'Customer {i}',
        'service_plan': random.choice(['Basic', 'Premium', 'Unlimited']),
        'location': f'City_{random.randint(1, 5)}'
    })
df_customers = pd.DataFrame(customers)
df_customers.to_csv('customers.csv', index=False)

# Generate Cell Towers
towers = []
for i in range(num_towers):
    towers.append({
        'tower_id': f'TOWER_{i:02d}',
        'location': f'City_{random.randint(1, 5)}',
        'status': 'Active'
    })
df_towers = pd.DataFrame(towers)
df_towers.to_csv('towers.csv', index=False)

# Generate Call Records (CDRs)
calls = []
start_time = datetime.now() - timedelta(days=1)
for i in range(num_calls):
    call_time = start_time + timedelta(minutes=random.randint(0, 1440))
    tower_id = f'TOWER_{random.randint(0, num_towers-1):02d}'
    # Introduce an anomaly: TOWER_05 has high failure rate
    status = 'Success'
    if tower_id == 'TOWER_05' and random.random() < 0.7:
        status = 'Failed'
    elif random.random() < 0.05:
        status = 'Failed'
        
    calls.append({
        'call_id': f'CALL_{i:04d}',
        'customer_id': f'CUST_{random.randint(0, num_customers-1):03d}',
        'tower_id': tower_id,
        'timestamp': call_time.isoformat(),
        'duration': random.randint(1, 600),
        'status': status
    })
df_calls = pd.DataFrame(calls)
df_calls.to_csv('cdrs.csv', index=False)

# Generate Support Tickets
tickets = []
for i in range(num_tickets):
    cust_id = f'CUST_{random.randint(0, num_customers-1):03d}'
    # Some tickets related to the anomaly
    if random.random() < 0.4:
        # Find a customer who used TOWER_05
        tower_05_users = df_calls[df_calls['tower_id'] == 'TOWER_05']['customer_id'].unique()
        if len(tower_05_users) > 0:
            cust_id = random.choice(list(tower_05_users))
            issue = "I'm experiencing frequent call drops in my area."
        else:
            issue = "General inquiry about my billing statement."
    else:
        issue = random.choice([
            "My data speed is very slow today.",
            "I want to upgrade my service plan.",
            "International roaming is not working.",
            "How do I pay my bill online?"
        ])
        
    tickets.append({
        'ticket_id': f'TICK_{i:03d}',
        'customer_id': cust_id,
        'timestamp': (datetime.now() - timedelta(hours=random.randint(1, 12))).isoformat(),
        'issue_description': issue,
        'status': 'Open'
    })
df_tickets = pd.DataFrame(tickets)
df_tickets.to_csv('tickets.csv', index=False)

print("Mock data generated: customers.csv, towers.csv, cdrs.csv, tickets.csv")
