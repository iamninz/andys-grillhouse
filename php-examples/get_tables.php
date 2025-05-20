<?php
// Example: Fetch and display all tables
// This script connects to your MySQL database and displays all tables

// Database credentials - update these with your actual MySQL credentials
$host = 'MYSQL_HOST'; // Update with your actual host
$dbname = 'MYSQL_DATABASE'; // Update with your actual database name
$username = 'MYSQL_USER'; // Update with your actual username
$password = 'MYSQL_PASSWORD'; // Update with your actual password

try {
    // Create a PDO connection
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    
    // Set error mode to exception
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Example query to get all tables
    $stmt = $pdo->query("SELECT * FROM tables ORDER BY zone, name");
    $tables = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // HTML output
    echo "<!DOCTYPE html>
<html>
<head>
    <title>Andy's Grillhouse Tables</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #7d0910; color: white; }
        tr:nth-child(even) { background-color: #f2f2f2; }
        .zone-header { background-color: #bc8379; color: white; font-weight: bold; }
    </style>
</head>
<body>
    <h1>Tables at Andy's Grillhouse</h1>";
    
    $currentZone = '';
    
    echo "<table>
        <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Capacity</th>
            <th>Zone</th>
            <th>X Position</th>
            <th>Y Position</th>
            <th>Shape</th>
        </tr>";
    
    foreach ($tables as $table) {
        // Check if we're entering a new zone
        if ($currentZone != $table['zone']) {
            $currentZone = $table['zone'];
            echo "<tr class='zone-header'><td colspan='7'>Zone: {$currentZone}</td></tr>";
        }
        
        echo "<tr>
            <td>{$table['id']}</td>
            <td>{$table['name']}</td>
            <td>{$table['capacity']}</td>
            <td>{$table['zone']}</td>
            <td>{$table['x']}</td>
            <td>{$table['y']}</td>
            <td>{$table['shape']}</td>
        </tr>";
    }
    
    echo "</table>
</body>
</html>";
    
    // Close the connection
    $pdo = null;
} catch (PDOException $e) {
    die("Database connection failed: " . $e->getMessage());
}
?>