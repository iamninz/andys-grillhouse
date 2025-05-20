<?php
// Example: Update reservation status
// This script allows updating the status of a reservation (completed, cancelled, confirmed)

// Database credentials - update these with your actual MySQL credentials
$host = 'MYSQL_HOST'; // Update with your actual host
$dbname = 'MYSQL_DATABASE'; // Update with your actual database name
$username = 'MYSQL_USER'; // Update with your actual username
$password = 'MYSQL_PASSWORD'; // Update with your actual password

// Initialize variables
$message = '';
$success = false;
$reservationId = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$reservation = null;

try {
    // Create a PDO connection
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    
    // Set error mode to exception
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Process form submission for status update
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['status'])) {
        $newStatus = $_POST['status'];
        
        // Validate status
        if (!in_array($newStatus, ['confirmed', 'completed', 'cancelled'])) {
            throw new Exception("Invalid status value.");
        }
        
        // Get the reservation id from form
        $reservationId = (int)$_POST['reservation_id'];
        
        // Update the reservation status
        $updateStmt = $pdo->prepare("UPDATE reservations SET status = ? WHERE id = ?");
        $result = $updateStmt->execute([$newStatus, $reservationId]);
        
        if ($result) {
            $success = true;
            $message = "Reservation #{$reservationId} status updated to '{$newStatus}' successfully!";
        } else {
            throw new Exception("Failed to update reservation status.");
        }
    }
    
    // If we have a reservation ID, get the reservation details
    if ($reservationId > 0) {
        $reservationStmt = $pdo->prepare(
            "SELECT r.*, t.name as table_name, t.zone 
             FROM reservations r
             JOIN tables t ON r.tableId = t.id
             WHERE r.id = ?"
        );
        $reservationStmt->execute([$reservationId]);
        $reservation = $reservationStmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$reservation) {
            $message = "Reservation not found.";
        }
    }
    
    // Get all reservations for the select dropdown
    $allReservationsStmt = $pdo->query(
        "SELECT r.id, r.name, r.date, r.time, r.status, t.name as table_name 
         FROM reservations r
         JOIN tables t ON r.tableId = t.id
         ORDER BY r.date DESC, r.time DESC
         LIMIT 100"
    );
    $allReservations = $allReservationsStmt->fetchAll(PDO::FETCH_ASSOC);
    
} catch (PDOException $e) {
    $message = "Database error: " . $e->getMessage();
} catch (Exception $e) {
    $message = "Error: " . $e->getMessage();
}
?>

<!DOCTYPE html>
<html>
<head>
    <title>Update Reservation Status - Andy's Grillhouse</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; max-width: 800px; margin: 0 auto; }
        h1 { color: #7d0910; }
        .form-group { margin-bottom: 15px; }
        label { display: block; margin-bottom: 5px; font-weight: bold; }
        select, button { padding: 8px; }
        button { background-color: #7d0910; color: white; border: none; padding: 10px 15px; cursor: pointer; }
        button:hover { background-color: #bc8379; }
        .success { color: green; padding: 10px; background-color: #d4edda; border-radius: 4px; margin: 10px 0; }
        .error { color: red; padding: 10px; background-color: #f8d7da; border-radius: 4px; margin: 10px 0; }
        .reservation-card { border: 1px solid #ddd; padding: 15px; margin-top: 20px; border-radius: 4px; }
        .reservation-details { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; }
        .detail-item { margin-bottom: 8px; }
        .detail-label { font-weight: bold; color: #555; }
        .status-confirmed { color: blue; }
        .status-completed { color: green; }
        .status-cancelled { color: red; }
        .status-label { display: inline-block; padding: 3px 8px; border-radius: 3px; color: white; }
        .status-confirmed { background-color: #007bff; }
        .status-completed { background-color: #28a745; }
        .status-cancelled { background-color: #dc3545; }
    </style>
</head>
<body>
    <h1>Update Reservation Status</h1>
    
    <?php if ($message): ?>
        <div class="<?php echo $success ? 'success' : 'error'; ?>">
            <?php echo $message; ?>
        </div>
    <?php endif; ?>
    
    <!-- Search/Selection Form -->
    <form method="get" action="">
        <div class="form-group">
            <label for="reservation_select">Select a Reservation:</label>
            <select id="reservation_select" name="id" onchange="this.form.submit()">
                <option value="">-- Select a Reservation --</option>
                <?php foreach ($allReservations as $res): ?>
                    <option value="<?php echo $res['id']; ?>" <?php echo ($reservationId == $res['id']) ? 'selected' : ''; ?>>
                        #<?php echo $res['id']; ?> - <?php echo $res['name']; ?> - 
                        <?php echo date('M j, Y', strtotime($res['date'])); ?> at <?php echo $res['time']; ?> - 
                        Table: <?php echo $res['table_name']; ?> - 
                        Status: <?php echo ucfirst($res['status']); ?>
                    </option>
                <?php endforeach; ?>
            </select>
        </div>
    </form>
    
    <?php if ($reservation): ?>
        <!-- Reservation Details Card -->
        <div class="reservation-card">
            <h2>Reservation #<?php echo $reservation['id']; ?></h2>
            
            <div class="reservation-details">
                <div class="detail-item">
                    <span class="detail-label">Name:</span> 
                    <?php echo htmlspecialchars($reservation['name']); ?>
                </div>
                
                <div class="detail-item">
                    <span class="detail-label">Date:</span> 
                    <?php echo date('l, F j, Y', strtotime($reservation['date'])); ?>
                </div>
                
                <div class="detail-item">
                    <span class="detail-label">Time:</span> 
                    <?php echo $reservation['time']; ?>
                </div>
                
                <div class="detail-item">
                    <span class="detail-label">Guests:</span> 
                    <?php echo $reservation['guests']; ?>
                </div>
                
                <div class="detail-item">
                    <span class="detail-label">Table:</span> 
                    <?php echo htmlspecialchars($reservation['table_name']); ?>
                </div>
                
                <div class="detail-item">
                    <span class="detail-label">Zone:</span> 
                    <?php echo htmlspecialchars($reservation['zone']); ?>
                </div>
                
                <div class="detail-item">
                    <span class="detail-label">Phone:</span> 
                    <?php echo htmlspecialchars($reservation['phone']); ?>
                </div>
                
                <div class="detail-item">
                    <span class="detail-label">Email:</span> 
                    <?php echo htmlspecialchars($reservation['email']); ?>
                </div>
                
                <div class="detail-item">
                    <span class="detail-label">Status:</span> 
                    <span class="status-label status-<?php echo $reservation['status']; ?>">
                        <?php echo ucfirst($reservation['status']); ?>
                    </span>
                </div>
                
                <?php if ($reservation['specialRequests']): ?>
                <div class="detail-item" style="grid-column: span 2;">
                    <span class="detail-label">Special Requests:</span> 
                    <?php echo nl2br(htmlspecialchars($reservation['specialRequests'])); ?>
                </div>
                <?php endif; ?>
            </div>
            
            <!-- Status Update Form -->
            <form method="post" action="" style="margin-top: 20px;">
                <input type="hidden" name="reservation_id" value="<?php echo $reservation['id']; ?>">
                
                <div class="form-group">
                    <label for="status">Update Status:</label>
                    <select id="status" name="status" required>
                        <option value="">-- Select New Status --</option>
                        <option value="confirmed" <?php echo ($reservation['status'] == 'confirmed') ? 'selected' : ''; ?>>Confirmed</option>
                        <option value="completed" <?php echo ($reservation['status'] == 'completed') ? 'selected' : ''; ?>>Completed</option>
                        <option value="cancelled" <?php echo ($reservation['status'] == 'cancelled') ? 'selected' : ''; ?>>Cancelled</option>
                    </select>
                </div>
                
                <button type="submit">Update Status</button>
            </form>
        </div>
    <?php elseif ($reservationId > 0): ?>
        <p>Reservation not found.</p>
    <?php else: ?>
        <p>Please select a reservation to view details and update status.</p>
    <?php endif; ?>
    
    <p style="margin-top: 20px;">
        <a href="get_reservations.php" style="color: #7d0910;">View All Reservations</a>
    </p>
</body>
</html>