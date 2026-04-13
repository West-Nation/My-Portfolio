<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php'; // Include PHPMailer

// Check if the script is being accessed via POST request
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Removed echo to avoid breaking header redirection

    $fullName = htmlspecialchars($_POST['full-name']);
    $email = htmlspecialchars($_POST['email']);
    $phone = htmlspecialchars($_POST['phone']);
    $companyName = htmlspecialchars($_POST['company-name']);
    $jobTitle = htmlspecialchars($_POST['job-title']);
    $date = htmlspecialchars($_POST['date']);
    $message = htmlspecialchars($_POST['message']);

    // Basic validation before attempting to send
    $errors = [];
    if (empty($fullName)) { $errors[] = 'Full name is required'; }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) { $errors[] = 'Invalid email address'; }
    if (empty($message)) { $errors[] = 'Message is required'; }
    if (!empty($errors)) {
        header('Location: index.html?status=validation_error&errors=' . urlencode(implode(', ', $errors)));
        exit;
    }

    $mail = new PHPMailer(true);
    // Set SMTP debug level from env (2 for verbose when SMTP_DEBUG=1), default 0
    $mail->SMTPDebug = getenv('SMTP_DEBUG') ? 2 : 0;
    // $mail->Debugoutput = 'html'; // Not needed when SMTPDebug=0

    try {
        // Server settings
        $mail->isSMTP();
        
        // Read SMTP configuration from environment variables for security
        $smtpHost = getenv('SMTP_HOST') ?: 'smtp.gmail.com';
        $smtpUser = getenv('SMTP_USER');
        $smtpPass = getenv('SMTP_PASS');
        $smtpPort = getenv('SMTP_PORT') ?: 587;
        $smtpSecure = getenv('SMTP_SECURE') ?: PHPMailer::ENCRYPTION_STARTTLS;
    
        // Validate required credentials
        if (!$smtpUser || !$smtpPass) {
            header('Location: index.html?status=error&errors=' . urlencode('SMTP credentials not configured'));
            exit;
        }
    
        $mail->Host = $smtpHost;
        $mail->SMTPAuth = true;
        $mail->Username = $smtpUser;
        $mail->Password = $smtpPass;
        $mail->SMTPSecure = $smtpSecure;
        $mail->Port = $smtpPort;
    
        // Recipients
        // Use a consistent From address and set reply-to to the user's email
        $fromAddress = $smtpUser; // enforce From to authenticated SMTP user
        $toAddress = getenv('MAIL_TO') ?: $smtpUser;
        $mail->setFrom($fromAddress, 'Portfolio Contact');
        $mail->Sender = $fromAddress; // set envelope sender to authenticated user as well
        $mail->addReplyTo($email, $fullName);
        $mail->addAddress($toAddress, 'Recipient Name');
    
        // Content
        $mail->isHTML(true);
        $mail->CharSet = 'UTF-8';
        $mail->Subject = 'Portfolio Contact Form Submission';
        $mail->Body = "
        <html>
        <body>
            <h2>New Contact Form Submission</h2>
            <p><strong>Full Name:</strong> $fullName</p>
            <p><strong>Email:</strong> $email</p>
            <p><strong>Phone:</strong> $phone</p>
            <p><strong>Company Name:</strong> $companyName</p>
            <p><strong>Job Title:</strong> $jobTitle</p>
            <p><strong>Date:</strong> $date</p>
            <p><strong>Message:</strong><br>$message</p>
        </body>
        </html>";
        $mail->AltBody = "New Contact Form Submission\n\nFull Name: $fullName\nEmail: $email\nPhone: $phone\nCompany Name: $companyName\nJob Title: $jobTitle\nDate: $date\nMessage:\n$message";
    
        $mail->send();
        // Redirect back to the homepage with success status for JS popup handling
        header('Location: index.html?status=success');
        exit;
    } catch (Exception $e) {
        // Redirect back with error status and message
        header('Location: index.html?status=error&errors=' . urlencode($mail->ErrorInfo));
        exit;
    }
} else {
    // Redirect for non-POST requests so the frontend can show an error popup
    header('Location: index.html?status=error&errors=' . urlencode('Method Not Allowed'));
    exit;
}
?>