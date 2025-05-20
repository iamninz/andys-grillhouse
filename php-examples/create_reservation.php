<?php
// Example: Create a new reservation
// This script demonstrates how to insert a new reservation into the database

// Database credentials - update these with your actual MySQL credentials
$host = 'MYSQL_HOST'; // Update with your actual host
$dbname = 'MYSQL_DATABASE'; // Update with your actual database name
$username = 'MYSQL_USER'; // Update with your actual username
$password = 'MYSQL_PASSWORD'; // Update with your actual password

// Process form submission
$message = '';
$success = false;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        // Create a PDO connection
        $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
        
        // Set error mode to exception
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        
        // Get form data
        $name = $_POST['name'] ?? '';
        $email = $_POST['email'] ?? '';
        $phone = $_POST['phone'] ?? '';
        $date = $_POST['date'] ?? '';
        $time = $_POST['time'] ?? '';
        $guests = (int)($_POST['guests'] ?? 0);
        $specialRequests = $_POST['specialRequests'] ?? null;
        $tableId = (int)($_POST['tableId'] ?? 0);
        
        // Basic validation
        if (empty($name) || empty($email) || empty($phone) || empty($date) || empty($time) || $guests <= 0 || $tableId <= 0) {
            throw new Exception("All fields are required and must be valid.");
        }
        
        // Check if table exists and has enough capacity
        $tableStmt = $pdo->prepare("SELECT * FROM tables WHERE id = ?");
        $tableStmt->execute([$tableId]);
        $table = $tableStmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$table) {
            throw new Exception("Selected table does not exist.");
        }
        
        if ($table['capacity'] < $guests) {
            throw new Exception("Selected table cannot accommodate {$guests} guests. Maximum capacity is {$table['capacity']}.");
        }
        
        // Check if table is available at the selected date and time
        $availabilityStmt = $pdo->prepare(
            "SELECT COUNT(*) as count FROM reservations 
             WHERE tableId = ? AND date = ? AND time = ? 
             AND status NOT IN ('cancelled', 'completed')"
        );
        $availabilityStmt->execute([$tableId, $date, $time]);
        $reservation = $availabilityStmt->fetch(PDO::FETCH_ASSOC);
        
        if ($reservation['count'] > 0) {
            throw new Exception("This table is already reserved at the selected date and time.");
        }
        
        // Insert new reservation
        $sql = "INSERT INTO reservations 
                (tableId, name, email, phone, date, time, guests, specialRequests, status, createdAt) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', NOW())";
        
        $stmt = $pdo->prepare($sql);
        $result = $stmt->execute([
            $tableId,
            $name,
            $email,
            $phone,
            $date,
            $time,
            $guests,
            $specialRequests
        ]);
        
        if ($result) {
            $reservationId = $pdo->lastInsertId();
            $success = true;
            $message = "Reservation created successfully! Your reservation ID is: {$reservationId}";
        } else {
            throw new Exception("Failed to create reservation.");
        }
        
    } catch (Exception $e) {
        $message = "Error: " . $e->getMessage();
    }
}

// Get available tables for the form
try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $tablesStmt = $pdo->query("SELECT * FROM tables ORDER BY zone, name");
    $tables = $tablesStmt->fetchAll(PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    $tables = [];
    $message = "Database connection failed: " . $e->getMessage();
}
?>

<!DOCTYPE html>
<html>
<head>
    <title>Create Reservation - Andy's Grillhouse</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; max-width: 800px; margin: 0 auto; }
        h1 { color: #7d0910; }
        .form-group { margin-bottom: 15px; }
        label { display: block; margin-bottom: 5px; font-weight: bold; }
        input, select, textarea { width: 100%; padding: 8px; box-sizing: border-box; }
        button { background-color: #7d0910; color: white; border: none; padding: 10px 15px; cursor: pointer; }
        button:hover { background-color: #bc8379; }
        .success { color: green; padding: 10px; background-color: #d4edda; border-radius: 4px; }
        .error { color: red; padding: 10px; background-color: #f8d7da; border-radius: 4px; }
        .table-select { margin-top: 20px; }
        .table-group { margin-top: 10px; border-top: 1px solid #ddd; padding-top: 10px; }
        .table-zone { font-weight: bold; margin-bottom: 5px; color: #7d0910; }
    </style>
</head>
<body>
    <h1>Create a New Reservation</h1>
    
    <?php if ($message): ?>
        <div class="<?php echo $success ? 'success' : 'error'; ?>">
            <?php echo $message; ?>
        </div>
    <?php endif; ?>
    
    <form method="post" action="">
        <div class="form-group">
            <label for="name">Name:</label>
            <input type="text" id="name" name="name" required>
        </div>
        
        <div class="form-group">
            <label for="email">Email:</label>
            <input type="email" id="email" name="email" required>
        </div>
        
        <div class="form-group">
            <label for="phone">Phone:</label>
            <input type="tel" id="phone" name="phone" required>
        </div>
        
        <div class="form-group">
            <label for="date">Date:</label>
            <input type="date" id="date" name="date" required min="<?php echo date('Y-m-d'); ?>">
        </div>
        
        <div class="form-group">
            <label for="time">Time:</label>
            <select id="time" name="time" required>
                <option value="">Select a time</option>
                <option value="09:00">9:00 AM</option>
                <option value="09:30">9:30 AM</option>
                <option value="10:00">10:00 AM</option>
                <option value="10:30">10:30 AM</option>
                <option value="11:00">11:00 AM</option>
                <option value="11:30">11:30 AM</option>
                <option value="12:00">12:00 PM</option>
                <option value="12:30">12:30 PM</option>
                <option value="13:00">1:00 PM</option>
                <option value="13:30">1:30 PM</option>
                <option value="14:00">2:00 PM</option>
                <option value="14:30">2:30 PM</option>
                <option value="15:00">3:00 PM</option>
                <option value="15:30">3:30 PM</option>
                <option value="16:00">4:00 PM</option>
                <option value="16:30">4:30 PM</option>
                <option value="17:00">5:00 PM</option>
                <option value="17:30">5:30 PM</option>
                <option value="18:00">6:00 PM</option>
                <option value="18:30">6:30 PM</option>
                <option value="19:00">7:00 PM</option>
                <option value="19:30">7:30 PM</option>
                <option value="20:00">8:00 PM</option>
                <option value="20:30">8:30 PM</option>
                <option value="21:00">9:00 PM</option>
            </select>
        </div>
        
        <div class="form-group">
            <label for="guests">Number of Guests:</label>
            <input type="number" id="guests" name="guests" min="1" max="12" required>
        </div>
        
        <div class="form-group">
            <label for="specialRequests">Special Requests (optional):</label>
            <textarea id="specialRequests" name="specialRequests" rows="3"></textarea>
        </div>
        
        <div class="table-select">
            <h3>Select a Table:</h3>
            
            <?php 
            $currentZone = '';
            foreach ($tables as $table): 
                if ($currentZone != $table['zone']) {
                    $currentZone = $table['zone'];
                    echo '<div class="table-group">';
                    echo '<div class="table-zone">Zone: ' . htmlspecialchars($currentZone) . '</div>';
                }
            ?>
                <div>
                    <input type="radio" id="table_<?php echo $table['id']; ?>" name="tableId" value="<?php echo $table['id']; ?>" required>
                    <label for="table_<?php echo $table['id']; ?>" style="display: inline;">
                        <?php echo htmlspecialchars($table['name']); ?> (Capacity: <?php echo $table['capacity']; ?>)
                    </label>
                </div>
            <?php 
                if ($currentZone != ($tables[array_key_exists(array_key_last($tables), $tables) ? array_key_last($tables) : 0])['zone']) {
                    echo '</div>';
                }
            endforeach; 
            ?>
        </div>
        
        <div class="form-group" style="margin-top: 20px;">
            <button type="submit">Create Reservation</button>
        </div>
    </form>
</body>
</html>