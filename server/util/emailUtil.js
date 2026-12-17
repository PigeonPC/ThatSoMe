import nodemailer from 'nodemailer';

const testAccount = await nodemailer.createTestAccount();

const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
        user: testAccount.user,
        pass: testAccount.pass,
    },
});

export async function sendWelcomeEmail(email, username) {
    const info = await transporter.sendMail({
        from: 'Auth System <noreply@example.com>',
        to: email,
        subject: 'Welcome!',
        text: `Hello ${username}! Welcome to our website.`,
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
}
