<?php
header('Content-Type: application/json');

include 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

// Read JSON body
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!$data) {
    echo json_encode(['success' => false, 'error' => 'Invalid JSON']);
    exit;
}

$eventId = isset($data['event_id']) ? intval($data['event_id']) : 0;
$fullname = isset($data['fullname']) ? trim($data['fullname']) : '';
$email = isset($data['email']) ? trim($data['email']) : '';

if ($eventId <= 0 || $fullname === '' || $email === '') {
    echo json_encode(['success' => false, 'error' => 'Missing required fields']);
    exit;
}

// Basic email validation
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'error' => 'Invalid email']);
    exit;
}

// Ensure event exists
$stmt = $cn->prepare("SELECT id FROM events WHERE id = ?");
$stmt->bind_param("i", $eventId);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows === 0) {
    echo json_encode(['success' => false, 'error' => 'Event not found']);
    $stmt->close();
    exit;
}
$stmt->close();

// Find or create participant
$participantId = null;
$stmt = $cn->prepare("SELECT id FROM participants WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->bind_result($participantId);
if ($stmt->fetch()) {
    // existing participant
    $stmt->close();
} else {
    $stmt->close();

    $stmtIns = $cn->prepare("INSERT INTO participants (fullname, email) VALUES (?, ?)");
    $stmtIns->bind_param("ss", $fullname, $email);
    if (!$stmtIns->execute()) {
        echo json_encode(['success' => false, 'error' => 'Failed to create participant']);
        $stmtIns->close();
        exit;
    }
    $participantId = $stmtIns->insert_id;
    $stmtIns->close();
}

// Check if already registered for this event
$stmt = $cn->prepare("SELECT id FROM registrations WHERE event_id = ? AND participant_id = ?");
$stmt->bind_param("ii", $eventId, $participantId);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows > 0) {
    echo json_encode(['success' => false, 'error' => 'You are already registered for this event']);
    $stmt->close();
    exit;
}
$stmt->close();

// Create registration
$stmt = $cn->prepare("INSERT INTO registrations (event_id, participant_id) VALUES (?, ?)");
$stmt->bind_param("ii", $eventId, $participantId);
if ($stmt->execute()) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'error' => 'Failed to create registration']);
}
$stmt->close();


