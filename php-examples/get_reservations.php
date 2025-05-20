<?php
// Example: Fetch and display all reservations
// This script connects to your MySQL database and displays all reservations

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
    
    // Example query to get all reservations with table information
    $sql = "SELECT r.*, t.name as table_name, t.zone 
            FROM reservations r
            JOIN tables t ON r.tableId = t.id
            ORDER BY r.date DESC, r.time DESC";
    
    $stmt = $pdo->query($sql);
    $reservations = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // HTML output
    echo "<!DOCTYPE html>
<html>
<head>
    <title>Andy's Grillhouse Reservations</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #7d0910; color: white; }
        tr:nth-child(even) { background-color: #f2f2f2; }
        .completed { background-color: #d4edda; }
        .cancelled { background-color: #f8d7da; }
        .upcoming { background-color: #fff6f3; }
        .date-header { background-color: #bc8379; color: white; font-weight: bold; }
    </style>
</head>
<body>
    <h1>Reservations at Andy's Grillhouse</h1>";
    
    // Filter for today's reservations
    $today = date('Y-m-d');
    echo "<h2>Today's Reservations ($today)</h2>";
    
    $todayReservations = array_filter($reservations, function($res) use ($today) {
        return $res['date'] == $today;
    });
    
    if (count($todayReservations) > 0) {
        echo "<table>
            <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Time</th>
                <th>Guests</th>
                <th>Table</th>
                <th>Zone</th>
                <th>Phone</th>
                <th>Status</th>
            </tr>";
        
        foreach ($todayReservations as $res) {
            $rowClass = '';
            if ($res['status'] == 'completed') {
                $rowClass = 'completed';
            } else if ($res['status'] == 'cancelled') {
                $rowClass = 'cancelled';
            } else {
                $rowClass = 'upcoming';
            }
            
            echo "<tr class='{$rowClass}'>
                <td>{$res['id']}</td>
                <td>{$res['name']}</td>
                <td>{$res['time']}</td>
                <td>{$res['guests']}</td>
                <td>{$res['table_name']}</td>
                <td>{$res['zone']}</td>
                <td>{$res['phone']}</td>
                <td>{$res['status']}</td>
            </tr>";
        }
        
        echo "</table>";
    } else {
        echo "<p>No reservations for today.</p>";
    }
    
    // All reservations
    echo "<h2>All Reservations</h2>";
    
    if (count($reservations) > 0) {
        echo "<table>
            <tr>
                <th>ID</th>
                <th>Date</th>
                <th>Time</th>
                <th>Name</th>
                <th>Guests</th>
                <th>Table</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Status</th>
            </tr>";
        
        $currentDate = '';
        
        foreach ($reservations as $res) {
            // Check if we're entering a new date
            if ($currentDate != $res['date']) {
                $currentDate = $res['date'];
                $formattedDate = date('l, F j, Y', strtotime($currentDate));
                echo "<tr class='date-header'><td colspan='9'>$formattedDate</td></tr>";
            }
            
            $rowClass = '';
            if ($res['status'] == 'completed') {
                $rowClass = 'completed';
            } else if ($res['status'] == 'cancelled') {
                $rowClass = 'cancelled';
            } else {
                $rowClass = 'upcoming';
            }
            
            echo "<tr class='{$rowClass}'>
                <td>{$res['id']}</td>
                <td>{$res['date']}</td>
                <td>{$res['time']}</td>
                <td>{$res['name']}</td>
                <td>{$res['guests']}</td>
                <td>{$res['table_name']}</td>
                <td>{$res['phone']}</td>
                <td>{$res['email']}</td>
                <td>{$res['status']}</td>
            </tr>";
        }
        
        echo "</table>";
    } else {
        echo "<p>No reservations found.</p>";
    }
    
    echo "</body>
</html>";
    
    // Close the connection
    $pdo = null;
} catch (PDOException $e) {
    die("Database connection failed: " . $e->getMessage());
}
?>