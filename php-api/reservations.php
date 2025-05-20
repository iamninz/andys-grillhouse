<?php
// API endpoint for reservations
require_once 'config.php';

$pdo = getConnection();
$method = $_SERVER['REQUEST_METHOD'];

// Get reservations
if ($method === 'GET') {
    if (isset($_GET['id'])) {
        // Get specific reservation by ID
        $id = (int)$_GET['id'];
        $stmt = $pdo->prepare(
            "SELECT r.*, t.name as table_name, t.zone as table_zone 
             FROM reservations r
             JOIN tables t ON r.tableId = t.id
             WHERE r.id = ?"
        );
        $stmt->execute([$id]);
        $reservation = $stmt->fetch();
        
        if ($reservation) {
            jsonResponse($reservation);
        } else {
            jsonResponse(['error' => 'Reservation not found'], 404);
        }
    } elseif (isset($_GET['date'])) {
        // Get reservations by date
        $date = $_GET['date'];
        $stmt = $pdo->prepare(
            "SELECT r.*, t.name as table_name, t.zone as table_zone
             FROM reservations r
             JOIN tables t ON r.tableId = t.id
             WHERE r.date = ?
             ORDER BY r.time ASC"
        );
        $stmt->execute([$date]);
        $reservations = $stmt->fetchAll();
        jsonResponse($reservations);
    } else {
        // Get all reservations
        $stmt = $pdo->query(
            "SELECT r.*, t.name as table_name, t.zone as table_zone
             FROM reservations r
             JOIN tables t ON r.tableId = t.id
             ORDER BY r.date DESC, r.time ASC"
        );
        $reservations = $stmt->fetchAll();
        jsonResponse($reservations);
    }
}

// Create a new reservation
if ($method === 'POST') {
    // Get JSON request body
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data || !isset($data['name']) || !isset($data['tableId']) || 
        !isset($data['date']) || !isset($data['time']) || !isset($data['guests'])) {
        jsonResponse(['error' => 'Required fields missing'], 400);
    }
    
    try {
        // Check if table exists
        $tableStmt = $pdo->prepare("SELECT * FROM tables WHERE id = ?");
        $tableStmt->execute([$data['tableId']]);
        $table = $tableStmt->fetch();
        
        if (!$table) {
            jsonResponse(['error' => 'Table not found'], 404);
        }
        
        // Check if table has enough capacity
        if ($table['capacity'] < $data['guests']) {
            jsonResponse([
                'error' => "Selected table cannot accommodate {$data['guests']} guests. Maximum capacity is {$table['capacity']}."
            ], 400);
        }
        
        // Check if table is available at the selected date and time
        $availabilityStmt = $pdo->prepare(
            "SELECT COUNT(*) as count FROM reservations 
             WHERE tableId = ? AND date = ? AND time = ? 
             AND status NOT IN ('cancelled', 'completed')"
        );
        $availabilityStmt->execute([$data['tableId'], $data['date'], $data['time']]);
        $result = $availabilityStmt->fetch();
        
        if ($result['count'] > 0) {
            jsonResponse(['error' => 'This table is already reserved at the selected date and time'], 400);
        }
        
        // Insert new reservation
        $stmt = $pdo->prepare(
            "INSERT INTO reservations 
             (tableId, name, email, phone, date, time, guests, specialRequests, status, createdAt) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())"
        );
        
        $stmt->execute([
            $data['tableId'],
            $data['name'],
            $data['email'] ?? null,
            $data['phone'] ?? null,
            $data['date'],
            $data['time'],
            $data['guests'],
            $data['specialRequests'] ?? null,
            $data['status'] ?? 'confirmed'
        ]);
        
        $id = $pdo->lastInsertId();
        
        // Return the newly created reservation
        $getStmt = $pdo->prepare(
            "SELECT r.*, t.name as table_name, t.zone as table_zone 
             FROM reservations r
             JOIN tables t ON r.tableId = t.id
             WHERE r.id = ?"
        );
        $getStmt->execute([$id]);
        $reservation = $getStmt->fetch();
        
        jsonResponse($reservation, 201);
    } catch (PDOException $e) {
        jsonResponse(['error' => 'Failed to create reservation: ' . $e->getMessage()], 500);
    }
}

// Update an existing reservation
if ($method === 'PUT') {
    if (!isset($_GET['id'])) {
        jsonResponse(['error' => 'Reservation ID is required'], 400);
    }
    
    $id = (int)$_GET['id'];
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data) {
        jsonResponse(['error' => 'Invalid data provided'], 400);
    }
    
    try {
        // Verify the reservation exists
        $checkStmt = $pdo->prepare("SELECT * FROM reservations WHERE id = ?");
        $checkStmt->execute([$id]);
        $reservation = $checkStmt->fetch();
        
        if (!$reservation) {
            jsonResponse(['error' => 'Reservation not found'], 404);
        }
        
        // If tableId is changing, verify the new table
        if (isset($data['tableId']) && $data['tableId'] != $reservation['tableId']) {
            $tableStmt = $pdo->prepare("SELECT * FROM tables WHERE id = ?");
            $tableStmt->execute([$data['tableId']]);
            $table = $tableStmt->fetch();
            
            if (!$table) {
                jsonResponse(['error' => 'New table not found'], 404);
            }
            
            // Check if new table has enough capacity
            $guestsToCheck = $data['guests'] ?? $reservation['guests'];
            if ($table['capacity'] < $guestsToCheck) {
                jsonResponse([
                    'error' => "New table cannot accommodate {$guestsToCheck} guests. Maximum capacity is {$table['capacity']}."
                ], 400);
            }
            
            // Check if new table is available (if date or time is also changing)
            $dateToCheck = $data['date'] ?? $reservation['date'];
            $timeToCheck = $data['time'] ?? $reservation['time'];
            
            if ($dateToCheck != $reservation['date'] || $timeToCheck != $reservation['time']) {
                $availabilityStmt = $pdo->prepare(
                    "SELECT COUNT(*) as count FROM reservations 
                     WHERE tableId = ? AND date = ? AND time = ? 
                     AND status NOT IN ('cancelled', 'completed')
                     AND id != ?"
                );
                $availabilityStmt->execute([$data['tableId'], $dateToCheck, $timeToCheck, $id]);
                $result = $availabilityStmt->fetch();
                
                if ($result['count'] > 0) {
                    jsonResponse(['error' => 'This table is already reserved at the selected date and time'], 400);
                }
            }
        }
        
        // Build the update query dynamically based on the fields provided
        $updateFields = [];
        $params = [];
        
        $possibleFields = [
            'tableId', 'name', 'email', 'phone', 'date', 'time', 
            'guests', 'specialRequests', 'status'
        ];
        
        foreach ($possibleFields as $field) {
            if (isset($data[$field])) {
                $updateFields[] = "$field = ?";
                $params[] = $data[$field];
            }
        }
        
        if (empty($updateFields)) {
            jsonResponse(['error' => 'No fields to update'], 400);
        }
        
        // Add the reservation ID to the parameters
        $params[] = $id;
        
        $sql = "UPDATE reservations SET " . implode(", ", $updateFields) . " WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        
        // Return the updated reservation
        $getStmt = $pdo->prepare(
            "SELECT r.*, t.name as table_name, t.zone as table_zone 
             FROM reservations r
             JOIN tables t ON r.tableId = t.id
             WHERE r.id = ?"
        );
        $getStmt->execute([$id]);
        $updatedReservation = $getStmt->fetch();
        
        jsonResponse($updatedReservation);
    } catch (PDOException $e) {
        jsonResponse(['error' => 'Failed to update reservation: ' . $e->getMessage()], 500);
    }
}

// Delete a reservation
if ($method === 'DELETE') {
    if (!isset($_GET['id'])) {
        jsonResponse(['error' => 'Reservation ID is required'], 400);
    }
    
    $id = (int)$_GET['id'];
    
    try {
        // First check if reservation exists
        $checkStmt = $pdo->prepare("SELECT * FROM reservations WHERE id = ?");
        $checkStmt->execute([$id]);
        $reservation = $checkStmt->fetch();
        
        if (!$reservation) {
            jsonResponse(['error' => 'Reservation not found'], 404);
        }
        
        // Delete the reservation
        $stmt = $pdo->prepare("DELETE FROM reservations WHERE id = ?");
        $stmt->execute([$id]);
        
        jsonResponse(['success' => true, 'message' => 'Reservation deleted successfully']);
    } catch (PDOException $e) {
        jsonResponse(['error' => 'Failed to delete reservation: ' . $e->getMessage()], 500);
    }
}

// Method not allowed
jsonResponse(['error' => 'Method not allowed'], 405);
?>