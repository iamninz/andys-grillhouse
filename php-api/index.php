<?php
// API index with instructions
?>
<!DOCTYPE html>
<html>
<head>
    <title>Andy's Grillhouse - PHP API</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            margin: 0;
            padding: 20px;
            max-width: 800px;
            margin: 0 auto;
            line-height: 1.6;
        }
        h1 { 
            color: #7d0910; 
            border-bottom: 2px solid #bc8379;
            padding-bottom: 10px;
        }
        pre {
            background-color: #f3eed9;
            padding: 15px;
            border-radius: 5px;
            overflow: auto;
        }
        .endpoint {
            margin-bottom: 30px;
            border: 1px solid #ddd;
            border-radius: 5px;
            padding: 15px;
        }
        .method {
            display: inline-block;
            padding: 3px 8px;
            border-radius: 3px;
            color: white;
            font-weight: bold;
            margin-right: 10px;
        }
        .get { background-color: #28a745; }
        .post { background-color: #007bff; }
        .put { background-color: #fd7e14; }
        .delete { background-color: #dc3545; }
        .url {
            font-family: monospace;
            background-color: #f8f9fa;
            padding: 3px 6px;
            border-radius: 3px;
        }
        .setup {
            background-color: #fff6f3;
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 20px;
        }
    </style>
</head>
<body>
    <h1>Andy's Grillhouse PHP API</h1>
    
    <div class="setup">
        <h2>Setup Instructions</h2>
        <p>Before using this API, update the database connection credentials in <code>config.php</code>:</p>
        <pre>$config = [
    'host'     => 'MYSQL_HOST',      // Update with your actual MySQL host
    'database' => 'MYSQL_DATABASE',  // Update with your actual database name
    'username' => 'MYSQL_USER',      // Update with your actual username
    'password' => 'MYSQL_PASSWORD'   // Update with your actual password
];</pre>
    </div>
    
    <h2>Available Endpoints</h2>
    
    <div class="endpoint">
        <h3>Tables</h3>
        
        <div>
            <span class="method get">GET</span>
            <span class="url">/tables.php</span>
            <p>Get all tables in the restaurant</p>
        </div>
        
        <div>
            <span class="method get">GET</span>
            <span class="url">/tables.php?id=5</span>
            <p>Get a specific table by ID</p>
        </div>
        
        <div>
            <span class="method post">POST</span>
            <span class="url">/tables.php</span>
            <p>Create a new table</p>
            <pre>// Example request body
{
  "name": "T15 (2)",
  "capacity": 2,
  "x": 300,
  "y": 150,
  "shape": "circle",
  "zone": "Bar"
}</pre>
        </div>
        
        <div>
            <span class="method put">PUT</span>
            <span class="url">/tables.php?id=5</span>
            <p>Update an existing table</p>
            <pre>// Example request body
{
  "x": 350,
  "y": 200,
  "capacity": 4
}</pre>
        </div>
        
        <div>
            <span class="method delete">DELETE</span>
            <span class="url">/tables.php?id=5</span>
            <p>Delete a table (only if it has no active reservations)</p>
        </div>
    </div>
    
    <div class="endpoint">
        <h3>Reservations</h3>
        
        <div>
            <span class="method get">GET</span>
            <span class="url">/reservations.php</span>
            <p>Get all reservations</p>
        </div>
        
        <div>
            <span class="method get">GET</span>
            <span class="url">/reservations.php?id=10</span>
            <p>Get a specific reservation by ID</p>
        </div>
        
        <div>
            <span class="method get">GET</span>
            <span class="url">/reservations.php?date=2025-05-20</span>
            <p>Get all reservations for a specific date</p>
        </div>
        
        <div>
            <span class="method post">POST</span>
            <span class="url">/reservations.php</span>
            <p>Create a new reservation</p>
            <pre>// Example request body
{
  "tableId": 5,
  "name": "John Smith",
  "email": "john@example.com",
  "phone": "555-123-4567",
  "date": "2025-05-25",
  "time": "18:00",
  "guests": 2,
  "specialRequests": "Prefer a quiet spot"
}</pre>
        </div>
        
        <div>
            <span class="method put">PUT</span>
            <span class="url">/reservations.php?id=10</span>
            <p>Update an existing reservation</p>
            <pre>// Example request body
{
  "status": "completed",
  "guests": 4
}</pre>
        </div>
        
        <div>
            <span class="method delete">DELETE</span>
            <span class="url">/reservations.php?id=10</span>
            <p>Delete a reservation</p>
        </div>
    </div>
    
    <div class="endpoint">
        <h3>Example Usage with Node.js</h3>
        <p>Here's how to use this API with a Node.js application:</p>
        <pre>// Example fetch from Node.js
const fetch = require('node-fetch');

async function getTables() {
  const response = await fetch('https://yourdomain.com/php-api/tables.php');
  const tables = await response.json();
  return tables;
}

async function createReservation(data) {
  const response = await fetch('https://yourdomain.com/php-api/reservations.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });
  
  return await response.json();
}</pre>
    </div>
</body>
</html>