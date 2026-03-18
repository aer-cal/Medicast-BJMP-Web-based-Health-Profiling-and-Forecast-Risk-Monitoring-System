<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PasswordMail extends Mailable
{
    use Queueable, SerializesModels;

    public $password;
    public $userName;
    public $userType;
    public $loginUrl;

    /**
     * Create a new message instance.
     */
    public function __construct($password, $userName, $userType)
    {
        $this->password = $password;
        $this->userName = $userName;
        $this->userType = $userType;
        $this->loginUrl = $this->resolveLoginUrl($userType);
    }

    /**
     * Resolve login URL based on the user role.
     */
    private function resolveLoginUrl($userType): string
    {
        $normalizedRole = strtolower(trim((string) $userType));

        return match ($normalizedRole) {
            'admin' => 'https://app.bjmpmedicast.com/login-admin',
            'warden' => 'https://app.bjmpmedicast.com/login-superuser',
            'jail_officer', 'jail_officers', 'jail officers' => 'https://app.bjmpmedicast.com/login-jailofficers',
            'unit_nurse', 'chief_nurse', 'unit nurse', 'chief nurse' => 'https://app.bjmpmedicast.com/login',
            default => 'https://app.bjmpmedicast.com/login',
        };
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Your Account Password - BJMP Management System',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.password',
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
