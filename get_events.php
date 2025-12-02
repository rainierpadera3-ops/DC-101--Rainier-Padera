
<?php
header('Content-Type: application/json');

include 'db.php';

// If database connection is available, try to load events from DB
if (isset($cn) && $cn instanceof mysqli && !$dbError) {
    $res = $cn->query("SELECT * FROM events");

    if ($res) {
        echo json_encode($res->fetch_all(MYSQLI_ASSOC));
        exit;
    }
}

// Fallback: return static sample events so the UI remains usable
http_response_code(200);
echo json_encode([
    [
        'id' => 1,
        'name' => 'Sample Tech Seminar',
        'date' => '2025-03-20',
        'location' => 'Main Auditorium'
    ],
    [
        'id' => 2,
        'name' => 'Sample Workshop',
        'date' => '2025-04-10',
        'location' => 'Room 101'
    ]
]);
