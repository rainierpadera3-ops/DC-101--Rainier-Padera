
<?php

// Adjust these to match your local MySQL setup
$dbHost = "localhost";
$dbUser = "root";
$dbPass = "";
$dbName = "event_reg_db";

/**
 * $cn will be either a valid mysqli connection or null if connection failed.
 * $dbError will contain the connection error message (if any).
 */
$dbError = null;
$cn = @new mysqli($dbHost, $dbUser, $dbPass, $dbName);

if ($cn->connect_error) {
    $dbError = $cn->connect_error;
    $cn = null;
} else {
    $cn->set_charset("utf8mb4");
}

