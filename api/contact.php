<?php
/**
 * AIR RAC — Server-Side Enquiry Handler (cPanel / PHP 8+ Compatible)
 *
 * Configure the recipient email addresses below with verified AIR RAC inboxes
 * prior to deploying to production hosting.
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'ok' => false,
        'message' => 'Method not allowed.'
    ]);
    exit;
}

// Honeypot spam check
if (!empty($_POST['company_website'] ?? '')) {
    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'message' => 'Invalid submission.'
    ]);
    exit;
}

$clean = static function (string $key, int $maxLen = 500): string {
    $val = trim((string) ($_POST[$key] ?? ''));
    $val = strip_tags($val);
    return mb_substr($val, 0, $maxLen);
};

$fullName    = $clean('full_name', 120);
$email       = trim((string) ($_POST['email'] ?? ''));
$telephone   = $clean('telephone', 40);
$country     = $clean('country', 40);
$location    = $clean('location', 120);
$service     = $clean('service', 120);
$projectType = $clean('project_type', 80);
$description = $clean('description', 3000);

$errors = [];

if ($fullName === '') {
    $errors[] = 'Full name is required.';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'A valid email address is required.';
}
if ($telephone === '' || !preg_match('/^[+\d\s().-]{7,24}$/', $telephone)) {
    $errors[] = 'A valid telephone number is required.';
}
if (!in_array($country, ['United Kingdom', 'Zimbabwe'], true)) {
    $errors[] = 'Please select a valid operating market.';
}
if ($location === '') {
    $errors[] = 'Location is required.';
}
if ($service === '') {
    $errors[] = 'Service required must be specified.';
}
if ($projectType === '') {
    $errors[] = 'Project type must be specified.';
}
if (mb_strlen($description) < 15) {
    $errors[] = 'Project description must be at least 15 characters.';
}

if ($errors !== []) {
    http_response_code(422);
    echo json_encode([
        'ok' => false,
        'message' => implode(' ', $errors)
    ]);
    exit;
}

// Prevent header injection
$safeEmail = str_replace(["\r", "\n"], '', $email);
$safeName  = str_replace(["\r", "\n"], '', $fullName);

// TODO: Replace placeholder recipient addresses with verified AIR RAC addresses before going live.
$recipients = [
    'United Kingdom' => 'uk-enquiries@airrac.example',
    'Zimbabwe'       => 'zw-enquiries@airrac.example',
];

$to = $recipients[$country];
if (str_ends_with($to, '.example')) {
    http_response_code(503);
    echo json_encode([
        'ok' => false,
        'message' => 'Enquiry email routing is awaiting verified AIR RAC inbox configuration.'
    ]);
    exit;
}

$subject = sprintf('[AIR RAC %s Enquiry] %s — %s', $country, $service, $safeName);
$body = implode("\n", [
    "New HVAC / Refrigeration Enquiry",
    "================================",
    "Market:       {$country}",
    "Location:     {$location}",
    "Full Name:    {$safeName}",
    "Email:        {$safeEmail}",
    "Telephone:    {$telephone}",
    "Service:      {$service}",
    "Project Type: {$projectType}",
    "",
    "Project Description:",
    $description,
]);

$headers = [
    'From: AIR RAC Website <noreply@' . ($_SERVER['HTTP_HOST'] ?? 'airrac.example') . '>',
    'Reply-To: ' . $safeName . ' <' . $safeEmail . '>',
    'Content-Type: text/plain; charset=UTF-8',
];

$sent = @mail($to, $subject, $body, implode("\r\n", $headers));

if (!$sent) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'Mail delivery failed on the server. Please contact us directly by phone or WhatsApp.'
    ]);
    exit;
}

echo json_encode([
    'ok' => true,
    'message' => "Thank you, {$safeName}. Your enquiry for {$country} has been submitted."
]);
