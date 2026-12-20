---
title: "Nourish to Flourish Account Creation"
---

## The result

One checkbox in Excel now creates a participant's portal account and sends their welcome email. With 5 to 10 participants a month it saves about 5 hours a month, and it took two other people out of the process, so one person owns it end to end.

## The Inspiration

I first implemented a “checkbox trigger” when I was building a [custom calendar for Run With Christ](https://carsonjones.dev/projects/#rwc-columbia-calendar-automation). In that system, a checkbox tick immediately triggered a Google Apps Script that created the calendar event. I like the simplicity of ticking a checkbox and thought it was very user-friendly, so that’s why I went with the same idea here.

## The Missing Piece

Creating each participant's portal account and welcome email involved two other people and manual handoffs. The person running Nourish to Flourish worked in an Excel directory, not the website dashboard, and had no direct way to give someone access.

## The Build

- A checkbox column in the program's Excel directory. Ticking it is the only manual step.
- An Azure Logic App that checks the table every 5 minutes and picks up ticked rows with no account yet.
- A Wix Velo HTTP function, protected by a secret key, that creates the member, assigns the Nourish To Flourish role and triggers the email.
- A timestamp written back to the row. People who already had an account are flagged and not emailed again.
- Cost kept to about $2 to $3 a month, with a $5 budget alert.

![Diagram: a ticked checkbox in Excel is picked up by an Azure Logic App every 5 minutes, which asks Wix to create the account and send the welcome email, then writes the date back to the row.](/images/work/ntf-onboarding/1.png)

## The breakdown

I first planned to send my own custom welcome email. Then I found Wix already runs an automation when someone becomes a site member, and you can't turn it off. A second email on top of it would have been redundant, so I customized the template Wix already sends and built on that.

I also chose a polled Azure Logic App over Power Automate Premium. The process had to run from any device and cost very little, and a check every 5 minutes was fast enough.
