# 08 — Admin panel guide

The admin panel is the private "back office" of your website. From here you can add articles, upload client reports, approve clients, change questions and more. You do not need our help for any of it.

You cannot damage the website design from here. If you are not sure about something, use **Hide** instead of **Delete**. Anything hidden can be shown again. Anything deleted is gone for good.

## Find what you need quickly

| I want to… | Go to |
|---|---|
| Let a client sign in | Client Access |
| Stop a client from signing in | Client Access |
| Give a client their monthly report | Portfolio Reports |
| Read what people asked the chat assistant | Chat Logs |
| See people who left their contact details | Chat Logs, or the Leads page |
| Publish an article, report or infographic | Insights |
| Change the questions on the home page | FAQs |
| Add a PMS, AIF, SIF or Gift City product | Products |
| Add a form for clients to download | Forms |
| Change the Privacy Policy or Terms | Legal Pages |
| Refresh the Global Markets table | Market Data |
| Update the quarterly results | Results Tracker |
| Show or hide a quiz game | Games config |
| Send an email to many people | Audience, Email Templates and Campaigns |

---

## 1. Signing in and out

1. Open **knowithcapital.vercel.app/admin** in your browser. Save it as a bookmark, because the website has no link to it.
2. Type your admin email and password.
3. Click **Sign in**. The Insights page opens first.

**Good to know**
- You stay signed in for 8 hours. After that, sign in again.
- After more than 5 wrong passwords, sign-in is locked for 1 hour. Wait, then try again.
- Forgot your password? Ask us to reset it. There is no "forgot password" link.
- To leave, click **Sign Out** at the bottom of the left menu. Always do this on a shared computer.

> **About the address:** your new website is at **knowithcapital.vercel.app** for now. The address www.knowithcapital.com still opens the old website, so please do not use its admin page. We will tell you when the new website has moved there.

> **Be careful:** the admin password opens all client names, emails, chats and reports. Do not share it on WhatsApp or email.

---

## 2. Finding your way around

The menu is on the left. On a phone, tap the three lines at the top right to open it.

**These small buttons mean the same thing on every page:**

| Button | What it does |
|---|---|
| Eye | Hide the item from the website, or show it again. In Insights, the eye opens a preview |
| Pencil | Edit |
| Bin | Delete for good. In most places you are asked to confirm first |
| Up and down arrows | Change the order |
| Two sheets | Make a copy |

**Long lists** are split into pages. At the bottom you will see something like "Showing 1–25 of 394". Click the numbers or arrows to move between pages. Where you see **Per page**, you can choose to show 10, 25, 50 or 100 at a time.

**Search boxes** work as you type. You do not need to press Enter.

**Messages:** green means it worked. Red means something needs your attention, and the message says what.

---

## 3. Client Access

**What it is for:** the list of people who may sign in to your website. If an email is not on this list, that person cannot sign in.

Your investor sheet has already been loaded, so about 394 people are on the list. The top right corner shows how many are **Approved** and the **Total**.

### Add one client
1. Type the client's name in **Name** and their email in **Email**.
2. Click **Add**.

They can sign in straight away. The website does not send them a message, so please tell them yourself.

### Add many clients from Excel
1. Prepare an Excel (.xlsx) or CSV file with two columns: **Name** and **Email**.
2. Click **Upload Excel or CSV** and choose the file.
3. A message tells you how many were added, how many were already on the list, and how many were skipped because the email was wrong.

> **Be careful:** if you upload a sheet that includes someone you suspended earlier, they become **Approved** again. Remove them from the sheet first.

### Stop someone from signing in
- Click the green **Approved** label next to their name. It changes to **Suspended**, and they lose access immediately, even if they are signed in.
- Click it again to give access back.

### Remove someone
Click the bin, then **Remove**. This also deletes their portfolio report. If you may need them again, use **Suspended** instead.

### Find someone
Type part of their name or email in **Search name or email**. The **Last sign-in** column shows when they last used the website, or "Never".

### Families who share one email
One email means one account. Where several family members share an email, the account shows the first name from your sheet, and everyone using that email sees the same report.

---

## 4. Portfolio Reports

**What it is for:** giving each client their monthly portfolio report as a PDF. The client signs in and sees it under **My Portfolio**.

### Upload reports
1. Make sure the client is in **Client Access** first.
2. Click **Choose PDF report(s)**. You can pick many files together.
3. Each file appears on its own line. Check two things on every line:
   - **The client.** If it is empty or wrong, click the box, type a name or email and pick the right person.
   - **The date.** This is the "as on" date of the report.
4. Click **Upload**. Wait until every line says **Saved**.

**A tip to save time:** put the client's name and the date in the file name, for example `Rohit-Sharma-30-Nov-2026.pdf`. The website then fills in the client and date for you. Always check them before you upload.

> **Very important:** check the client's name on every line. If you choose the wrong person, that person will see someone else's report. If it happens, delete the report immediately with the bin.

### What to remember
- Each client has only **one** report. When you upload a new one, the old one is deleted automatically. Keep your own copies if you need past months.
- Each PDF can be up to **60 MB**.
- Clients are **not** told automatically. Please let them know their new report is ready.
- The line "… of … active clients have a report" shows how many are done.

### See, download or delete a report
Find the client in the list below. The three buttons open the report, download it or delete it.

---

## 5. Chat Logs

**What it is for:** reading every conversation people have with the AI on your website. This includes the public chat assistant and the research tools used by clients.

### Read a conversation
1. Click a conversation on the left. The newest are at the top.
2. The full conversation opens on the right.
3. If the person shared details such as age, income or goals, you will see them under **Collected details**.

### Find a conversation
- Use the drop-down at the top to see only one tool, for example **Website Assistant** or **Tax Advisor**.
- Or type a name, email or any word in the search box.
- Click the round arrow to load new conversations.

### What the labels mean

| Label | Meaning |
|---|---|
| Lead captured | The person left contact details. Please call or email them |
| Report generated | The AI prepared a report for them |
| Approved client | They are on your Client Access list |
| Website visitor | They did not sign in, so we do not know who they are |

**Please check this page every day in the first weeks.** It shows you new enquiries, and whether the AI is answering well.

### The Leads page
This is a simple list of everyone who left contact details in the chat: name, phone, email, city, amount and date. It is not in the menu. Open it at **knowithcapital.vercel.app/admin/leads** and bookmark it.

Enquiries from the **Contact form** do not appear here. They arrive by email.

---

## 6. Insights

**What it is for:** publishing articles, research reports and infographics on the Insights page. The three newest also show on the home page.

There are three types:

| Type | Use it when | Goes live |
|---|---|---|
| **PDF Report** (recommended) | You have a finished PDF | Only when you click **Publish** |
| **Written Article** | You want to type or paste the text | As soon as you save |
| **Infographic** | You have one picture to share | As soon as you save |

### Publish a PDF report
1. Click **New Insight**. **PDF Report** is already chosen.
2. Choose your PDF (up to 30 MB) and click **Upload & Convert**.
3. Wait 1 to 2 minutes and keep the window open. The AI turns the PDF into a web article.
4. Click **Preview article**. Compare the numbers, tables and charts with your PDF, because the AI can make mistakes.
5. Correct the **Title** and **Summary** if needed. You can also add your own **Cover image**.
6. Click **Publish**. If you are not ready, click **Save as draft**. Visitors cannot see a draft.

### Write an article yourself
1. Click **New Insight**, then **Written Article**.
2. Fill in the title, short description and cover image, then type your article.
3. Click **Save Insight**. It goes live immediately.

### Add an infographic
1. Click **New Insight**, then **Infographic**.
2. Choose the picture and click **Save Insight**. It appears in the sliding pictures at the top of the Insights page.

### Change something later
- **Take it off the website:** click the green **Published** label. It changes to **Draft**. Click again to put it back.
- **Edit the title, summary or cover:** click the pencil.
- **Replace the PDF:** click the pencil, open **Replace with an updated PDF**, choose the new file and click **Re-convert**. If the report is already published, the new version shows on the website as soon as it is ready.
- **Delete:** click the bin. The article and its files are removed for good.

The text inside a converted PDF article cannot be edited here. Correct the PDF and convert it again.

---

## 7. FAQs

**What it is for:** the "Investors are asking" box on your home page.

- **Add:** click **Add question**, type the question and a short answer, and click **Add question** again.
- **Edit:** click the pencil, make the change and click **Save changes**.
- **Change the order:** use the up and down arrows. The top question shows first.
- **Hide or show:** click the eye.
- **Delete:** click the bin, then **Delete**.

Changes show on the website within a minute. A "book a consultation" link is added to every answer automatically, so you do not need to write one.

---

## 8. Products (SIF, AIF, Gift City and PMS)

**What it is for:** the product lists under Markets → Indian Market. No free source supplies this information automatically, so you provide it. **All four lists are empty at the moment**, and visitors see "We are curating this list".

Choose the correct tab first: **SIF**, **AIF**, **Gift City** or **PMS**.

### Add many products from Excel (easiest)
1. Click **Download template**. It opens in Excel with all the right headings and one example row.
2. Delete the example row. Fill in one product per row.
3. Choose one of these:
   - **Add to the list** keeps the current products and adds yours.
   - **Replace the whole list** removes the current products in that tab and puts yours instead.
4. Click **Upload Excel or CSV** and choose your file.

> **Be careful:** when you upload an updated sheet each month, choose **Replace the whole list**. If you choose **Add to the list**, every product will appear twice.

### What to write in each column

| Column | What to write | Example |
|---|---|---|
| **Name** (must be filled) | Product name | Core Fund |
| Manager | Company that runs it | Stallion Asset |
| Logo URL | Web link to the logo. You can leave it empty and upload the logo later | |
| Category | Type of product | Multi Cap & Flexi Cap |
| Strategy | Broad type | Equity |
| Benchmark | Index it is compared with | BSE 500 TRI |
| Inception Date | Start date | 01-Oct-2018 |
| AUM (Cr) | Size in crore, number only | 10673.62 |
| Category Rank (3Y) | Position by 3-year return | 1 |
| Ranked Out Of | Out of how many products | 383 |
| 1M, 3M, 6M, 1Y, 2Y, 3Y, 5Y, 10Y | Returns in percent | 13.71 |
| Since Inception | Return since start, in percent | 27.26 |
| Returns As On | Date of these returns | 31-Oct-2026 |
| Min Investment | Smallest amount | ₹50 lakh |
| Fees | Fee details | 2% + 20% over 12% |
| Notes | A short line for the card | |
| Link | Web page for more details | |

If you do not have a number, leave it empty or write NA.

### Add or change one product
- Click **Add product**, fill in the form and click **Add product**. Only the name is required.
- To add a logo, click **Upload** next to the logo box.
- To change a product, click its pencil. To hide it, click the eye.

**Please check the numbers carefully.** The website shows exactly what you enter and does not check it.

---

## 9. Forms

**What it is for:** forms that clients can download, such as KYC or transfer forms. Visitors find them through the **Forms** link at the bottom of the website. **No forms have been added yet.**

### Add a form
1. Click **Add form**.
2. Type a clear title, for example "Individual KYC form".
3. Choose the group: KYC, Transfer, Transmission, Transaction or Other.
4. Add a short description if you like.
5. Choose the file (PDF or picture, up to 30 MB) and click **Add form**.

### When a form changes
Click the pencil, choose the new file under **Replace the file** and click **Save changes**. The old file is removed.

Use the eye to hide a form, or the bin to delete it.

---

## 10. Legal Pages

**What it is for:** the wording of your Privacy Policy, Terms of Service and Disclosures pages.

> **Needs your decision before launch:** these pages currently show the documents you sent us, which were written for **Prudent / FundzBazar**. They mention Prudent's name and ARN, and say that PAN and other personal details are collected, which this website does not do. Please ask your adviser for wording written for Knowith Capital.

### Change the wording
1. Choose the page at the top.
2. Paste the new wording into the **Text** box.
3. Click **Save**. The website updates within a minute.
4. Click **View on the website** to check it.

### Making it look neat
- Start a line with `# ` to make it a big heading.
- Start a line with `## ` to make it a smaller heading.
- Start a line with `- ` to make a bullet point.
- Leave an empty line between paragraphs.

If you empty the box and save, visitors see "This page is being finalised". Saving replaces the old wording, so keep a copy in Word.

---

## 11. Market Data

**What it is for:** the Global Markets table with 20 countries. It updates by itself every morning at about 6 AM, so normally you do nothing here.

- **Generate Now (Manual)** makes a fresh report. Use it only if the morning update did not happen. It can take up to a minute.
- **Delete** removes the current report immediately, without asking first. You should rarely need it.

### Risk-free rate
This is the return an investor could get with almost no risk, such as from government treasury bills. The website uses it to calculate the Sharpe ratio on the Indian Market page. It is **6.5%** now.

To change it, type the new rate and click **Save**. After that, a **Reset to 6.5%** button appears, which brings back the original.

---

## 12. Results Tracker

**What it is for:** the Quarterly Results Tracker on the Insights page. It needs a special data file called **new.json**, which is prepared outside the website. If you do not prepare this file yourself, ask the person who does, or ask us.

### Update the tracker
1. Click **Choose update file (.json)** and pick `new.json`.
2. Check that **Add to the tracker and replace matching items** is selected.
3. Click **Apply update**.
4. Read the result. It shows how many items were added, replaced or skipped, and why.

The website shows the new data within about five minutes. **Update history** at the bottom lists past updates.

> **Be careful:** **Replace the whole tracker** removes everything and uses only your file. Before using it, click **Download the current library.json** so you have a backup.

---

## 13. Games config

**What it is for:** choosing which quiz games visitors can see.

1. Click a game to switch it on or off.
2. Click **Save Configuration**. If you leave without saving, nothing changes.

There are nine games. When this guide was updated, seven were on. **Season Survivor** and **Freedom Stack** were off.

---

## 14. Sending emails to many people

Three menu items work together:

| Menu item | Think of it as |
|---|---|
| **Audience** | Your address book |
| **Email Templates** | Your ready-made letters |
| **Campaigns** | Sending one letter to many people |

This is separate from the sign-in codes that clients receive. Those are sent automatically.

### The short version
1. Put people in **Audience** (one click copies all your clients).
2. Prepare the letter in **Email Templates**.
3. Create a **Campaign** and save it as a draft.
4. Send a **Test Email** to yourself and read it.
5. Happy with it? Click **Send or Schedule**.

### Audience: your address book
Client Access and Audience are two different lists. Your clients are not in Audience until you copy them.

- **Copy all your clients:** click **Copy from Client Access**. Everyone who is active there is added. Nobody is emailed by this. Click it again whenever you add new clients; nobody is added twice.
- **Add people from a file:** click **Upload Excel or CSV**. The file needs a **Name** column and an **Email** column. A message tells you how many were added and how many were skipped.
- **Add one person:** click **Add Contact**, fill in first name and email, and click **Save Contact**. Last name and mobile number are optional.
- **Change or remove:** use the pencil or the bin.
- **Find:** type in the search box.

**Unsubscribed people:** anyone who clicks Unsubscribe in an email gets an **Unsubscribed** label here. They are never sent a campaign again, even if you forget. This does not affect their sign-in codes.

### Email Templates: your ready-made letters
Ten designs are already there, including Welcome Email, Newsletter, Portfolio Review, Tax Planning Reminder, Event Invitation and Festival Greeting.

| Letter | When to use it | Before you send |
|---|---|---|
| **Welcome Email** | A new client joins | Ready to send |
| **Newsletter** | Your regular update | Ready to send. Add your own news if you like |
| **Investment Update** | Invite clients to review their plan with you | Ready to send |
| **Market Intelligence** | Invite people to the Markets page | Ready to send |
| **Portfolio Review** | After you upload reports in **Portfolio Reports** | Ready to send. Choose only the people whose report you uploaded |
| **Tax Planning Reminder** | January to March | Ready to send. Check that the tax rules have not changed |
| **Event Invitation** | An event | Fill in the event name, date and place |
| **Webinar** | An online session | Fill in the topic, date and speaker |
| **Festival Greeting** | Festivals | Ready to send |
| **Product Launch** | Announces your new website | Ready to send, or change the words to announce something else |

The event and webinar letters have gaps marked **[Add ...]**. The website refuses to send them until you fill these in. When someone clicks the button in these two letters, it opens an email to you, so you can count who is coming.

**Change a ready-made letter:**
1. Click the pencil on the template.
2. Click any words in the letter and type over them.
3. Click a button in the letter. A box appears at the top: type the web address it should open, for example `https://knowithcapital.com/insights`.
4. To greet each person by name, click where the name should go, then **Insert Variable**, then **First Name**.
5. Click **Save Changes**.

Made a mistake? Press **Ctrl + Z**, or leave the page without saving.

**Make your own:**
1. Click **Create Template** and type a name at the top.
2. Use the **Add Block** buttons on the left to add a Heading, Text, Image, Button or Divider (a line).
3. Click any block to change its words, colour or position.
4. Use **Desktop** and **Mobile** at the top to see how it looks on both.
5. Click **Save Template**.

**Copy or delete:** use the copy button or the bin. The bin asks you first. A template that is used by a draft campaign cannot be deleted.

If you do not know someone's first name, the email says "Investor" instead. An **Unsubscribe** link is added to every email by itself.

### Campaigns: sending the email

**Step 1. Prepare it**
1. Click **New Campaign**. Click **Next Step** after each page.
2. **Campaign Details:** give it a name. Only you see this. Write a subject line, or leave it empty to use the template's own. **Replies go to** is the inbox where answers arrive.
3. **Choose Template:** click the design you want.
4. **Select Recipients:** tick the people, or tick the box at the top to choose everyone. If you search first, that box chooses only the people you see.
5. **Preview:** read the email carefully. A yellow box lists anything that must be changed before it can be sent.
6. **Schedule:** choose **Save as Draft**.
7. **Confirmation:** click **Save Draft**. Nothing has been sent.

**Step 2. Test it**
1. On the campaign's page, click **Test Email**, type your own email address and send.
2. Open it on your phone and your computer. Click every button in it.
3. Something wrong? Click **Edit**, or change the template, and test again.

**Step 3. Send it**
1. Click **Send or Schedule**.
2. Choose **Send Now**, or **Schedule Later** with a date and time (India time).
3. Check the number of people, then click **Send Campaign** or **Schedule Campaign**.

A scheduled email goes out within about 30 minutes after the time you chose, not at the exact minute. It is sent as it looked when you scheduled it, even if you change the template later.

> **Be careful:** an email that has gone out cannot be taken back.

**While it is being sent** you can use these buttons on the campaign's page:

| Button | What it does |
|---|---|
| **Pause** | Stops for now. Click **Resume** to carry on |
| **Stop** | Stops for good. People already emailed keep their email |
| **Duplicate** | Makes a new draft with the same letter and people |

**Daily limit:** up to 250 campaign emails go out in 24 hours. The free email plan allows 300 a day, and the rest is kept for clients' sign-in codes. A bigger campaign carries on by itself the next day, so an email to all 394 clients takes about two days.

### Reading the results
Open the campaign with the eye button.

| Word | Meaning |
|---|---|
| **Sent** | The email was handed over for delivery |
| **Opened** | The person looked at it. This is only a guide: some email apps hide it, and some count an open by themselves |
| **Clicked** | The person clicked a link or button in it |
| **Failed** | It could not be sent. The reason is written under the status |

The **Timeline** at the bottom tells the story of the campaign. If it paused by itself, the reason is there; please send that line to us.

An email that was sent but came back later (for example, a closed mailbox) is not shown here. We can see those in Brevo, the email service.

---

## 15. Your regular tasks

**Every day (5 minutes, especially after launch)**
- Read new conversations in **Chat Logs** and call anyone marked "Lead captured".
- Check the email inbox that receives Contact form enquiries.

**Every month**
- Upload each client's report in **Portfolio Reports** and tell clients it is ready.
- Add new clients in **Client Access**, and suspend those who have left.
- Upload the latest product sheet in **Products** (choose **Replace the whole list**).
- Publish at least one new article in **Insights**.

**Every quarter**
- Update the **Results Tracker**.
- Check the **risk-free rate** in Market Data.
- Read your **FAQs** and **Forms** once to make sure they are still correct.

---

## 16. If something goes wrong

| Problem | What to do |
|---|---|
| A client says "This email isn't registered" | Search for them in **Client Access**. Check the spelling, and that they are not Suspended |
| A client did not get the code | Ask them to check Spam. A client can ask for 3 codes an hour, and each works for 10 minutes |
| A client is locked out | This happens after more than 2 wrong codes. They can try again after 1 hour |
| A client cannot see their report | Check in **Portfolio Reports** that it was uploaded to the same email they sign in with |
| "Failed to fetch" when uploading | Check your internet and try once more. If it happens again, send us a screenshot |
| A PDF does not convert in Insights | Try again. If it fails twice, try a smaller PDF or send it to us |
| My change is not on the website | Wait one minute, then refresh the page |
| I am suddenly asked to sign in again | Your 8 hours are over. Sign in again |

When you ask us for help, send a screenshot of the whole screen, and say what you clicked and at what time.

---

## 17. What you cannot change here

Please ask us to change these:
- The text on the Home, Approach, Services, About and Why Choose Us pages
- The phone number, email, address, ARN and the figures on the home page
- Quiz questions and calculator settings
- What the chat assistant knows about Knowith
- Your admin email and password

---

## 18. Keeping client information safe

- Use a long password that you do not use anywhere else.
- Sign out on shared computers.
- Suspend clients who leave.
- Check the client's name before every report upload.
- Never ask clients to type PAN, bank details or passwords in the chat.
