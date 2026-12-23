# 09 — Where your data lives

This guide explains what information the website keeps, where it is kept and who can see it.

## The short answer

- To let a client sign in, the website keeps only their **name and email**.
- It does **not** ask clients for PAN, bank details or a password.
- Client information is kept in a private database. Visitors cannot open it.
- The website is **not connected** to your clients' investments. Those stay with FundzBazar.
- Each client can see only their own report.

## What is kept, and who can see it

| Information | Who can see it |
|---|---|
| Client names and emails | You, in Client Access |
| Client portfolio reports | You, and that one client |
| Chats with the research tools, including details such as age, income and goals | You, in Chat Logs |
| Chats with the website assistant, and contact details people leave | You, in Chat Logs and Leads |
| Your email address book (Audience) | You |
| Contact form enquiries | Whoever opens that email inbox. They are not kept in the website database |
| Quiz names and scores | Everyone, in the top ten |
| Articles, FAQs, products, forms, market tables | Everyone, once published |
| Calculator numbers | Nobody. They are not saved |
| Admin password and sign-in codes | Nobody. They are scrambled, so even we cannot read them |

Your developer can also reach the database, because they look after the website. If you would like a written agreement about this, please ask.

## Outside services the website uses

A website needs other companies to work, just as an office needs electricity and internet.

| Service | What it does | What it receives |
|---|---|---|
| Vercel | Runs the website | Everything that passes through the website |
| Neon | Keeps the database | The information listed above |
| Cloudflare | Keeps client reports in private storage | The PDF files |
| Cloudinary | Keeps public pictures and PDFs, such as articles and forms | Those files |
| Google Gemini | Runs the AI | What people type to the AI, and the PDFs you upload in Insights |
| Brevo | Sends emails | The person's email address and the message |
| Web3Forms | Delivers the contact form | What the visitor wrote |
| Yahoo Finance, AMFI, TigZig, mfapi, Google News | Give market data and news | Nothing about your clients |

Your **client list and client reports are not sent to the AI.**

## How it is protected

- Only someone with the admin password can open the admin panel. It signs out after 8 hours.
- Many wrong passwords or codes lock the sign-in for 1 hour.
- Clients sign in with a new code each time. No password can be stolen.
- Client reports have no public link. The website checks who is asking before it opens one.
- Suspending a client stops them immediately.
- The connection to the website is secure (https).

## Your part

- Keep the admin password private.
- Check the client's name before you upload a report.
- Tell clients not to type PAN, bank details or passwords in the chat.
- Suspend people who are no longer clients.

## If a client asks you to delete their information

1. Remove them in **Client Access**. This deletes their sign-in record and their report.
2. Remove them from **Audience**, if they are there.
3. Ask your developer to delete their old chats. These stay until someone deletes them.

## Please fix before launch

Your published **Privacy Policy** does not match this guide. It is Prudent's document, and says that details such as PAN and date of birth are collected. Please ask your adviser for a policy written for this website. They can use this guide to write it.

## Message you can send to clients

> Your privacy matters to us. To sign in to our website, we use only your name and email. We do not ask for your PAN, bank details or a password. Your portfolio report can be opened only by you and our team. If you use our AI tools, your chat is saved so that we can help you better, and it is processed by Google's AI service. Please do not type PAN, bank details or passwords there.
