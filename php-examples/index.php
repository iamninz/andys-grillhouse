<?php
// Index file for PHP examples
?>
<!DOCTYPE html>
<html>
<head>
    <title>Andy's Grillhouse - PHP Database Examples</title>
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
        .intro {
            background-color: #fff6f3;
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 20px;
        }
        .example-list {
            display: grid;
            grid-template-columns: 1fr;
            gap: 15px;
        }
        .example-card {
            border: 1px solid #ddd;
            border-radius: 5px;
            padding: 15px;
            transition: transform 0.2s;
        }
        .example-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        h3 {
            margin-top: 0;
            color: #7d0910;
        }
        .example-desc {
            color: #555;
            margin-bottom: 15px;
        }
        .view-btn {
            display: inline-block;
            background-color: #7d0910;
            color: white;
            padding: 8px 15px;
            text-decoration: none;
            border-radius: 4px;
            font-weight: bold;
        }
        .view-btn:hover {
            background-color: #bc8379;
        }
        .setup-section {
            margin-top: 30px;
            padding: 15px;
            border: 1px solid #ddd;
            border-radius: 5px;
            background-color: #f9f9f9;
        }
        code {
            background-color: #f3eed9;
            padding: 2px 5px;
            border-radius: 3px;
            font-family: monospace;
        }
    </style>
</head>
<body>
    <h1>Andy's Grillhouse - PHP Database Examples</h1>
    
    <div class="intro">
        <p>These PHP examples demonstrate how to connect to and interact with the MySQL database for Andy's Grillhouse. You can use these examples to integrate the database with other PHP applications or to build additional features.</p>
    </div>
    
    <div class="example-list">
        <div class="example-card">
            <h3>View All Tables</h3>
            <p class="example-desc">View all tables in the restaurant with their details and properties, organized by zone.</p>
            <a href="get_tables.php" class="view-btn">View Example</a>
        </div>
        
        <div class="example-card">
            <h3>View All Reservations</h3>
            <p class="example-desc">View all reservations with today's reservations highlighted at the top, including customer details and status.</p>
            <a href="get_reservations.php" class="view-btn">View Example</a>
        </div>
        
        <div class="example-card">
            <h3>Create New Reservation</h3>
            <p class="example-desc">Form to create a new reservation with table selection, availability checking, and validation.</p>
            <a href="create_reservation.php" class="view-btn">View Example</a>
        </div>
        
        <div class="example-card">
            <h3>Update Reservation Status</h3>
            <p class="example-desc">Update a reservation's status (confirmed, completed, cancelled) with detailed view of the reservation.</p>
            <a href="update_reservation_status.php" class="view-btn">View Example</a>
        </div>
    </div>
    
    <div class="setup-section">
        <h2>Setup Instructions</h2>
        <p>Before using these examples, you need to update the database connection credentials in each file:</p>
        <ol>
            <li>Open each PHP file in an editor</li>
            <li>Find the following lines near the top of each file:
                <pre><code>$host = 'MYSQL_HOST';
$dbname = 'MYSQL_DATABASE';
$username = 'MYSQL_USER';
$password = 'MYSQL_PASSWORD';</code></pre>
            </li>
            <li>Replace them with your actual MySQL credentials from cPanel</li>
            <li>Save the files and upload them to your web server</li>
        </ol>
        <p><strong>Note:</strong> These examples include basic security measures like prepared statements, but you should review and enhance them before using in a production environment.</p>
    </div>
</body>
</html>