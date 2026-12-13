# Split with friends: Product Requirements

## Problem statement
On group trips, different people pay for different things. By the end, nobody is sure who spent what or who still owes money. Working it out by hand is slow, error-prone and can feel awkward.

## Target users
Groups of 3 to 10 friends or family on a trip, mostly in India, using their phones and spending in rupees.

## User personas
| Persona | Situation | Wants |
|---|---|---|
| **Priya, the organiser** | Books the stay and cabs, pays the big bills | To get money back without chasing people |
| **Arjun, the casual payer** | Pays for some meals and tickets | To add an expense in seconds and be done |
| **Neha, the checker** | Pays little during the trip | To see what they owe and why, and trust the number |

## User journey
1. Priya creates a trip ("Goa, December") and copies its link.
2. Priya shares the link with the group.
3. Friends are added by name.
4. After each spend, someone adds: what it was for, who paid, amount, and who shares it.
5. Anyone checks each person's paid amount, share and balance.
6. At the end, people follow the "who pays whom" list to settle up.

## Key pain points
- Expenses are forgotten if not noted right away.
- Not everyone shares every expense.
- Manual maths causes mistakes and disputes.
- Many small back-and-forth payments are tiring.
- People dislike installing apps or signing up.

## Success metrics
Checked by trying the app with a few friends, as Version 1 collects no usage data.
- A new user creates a trip and adds a first expense in under 2 minutes, unaided.
- Adding another expense takes under 30 seconds.
- Balances match a hand calculation in every test case.
- After all suggested payments, everyone's balance is ₹0.
- Every screen works on a small phone with no sideways scrolling.

## MVP scope
**MVP** means the smallest version worth using.

**In Version 1:** create a trip, add friends and expenses, see balances and who pays whom. Data is saved online, so a trip is shared by everyone with its link.

**Later step:** put the app on the web so friends can open the link on their phones.

**Out of scope:** login, moving real money, other currencies, unequal splits.

## Assumptions
- Everyone has internet when adding or checking expenses.
- Everyone with the link is trusted to add and change things.
- Each expense has one payer and is split equally among the chosen people.
- The payer does not have to be one of the people sharing the expense.
- Friends have different names within a trip.
- Amounts are whole rupees. Leftover rupees from a split go one each to some people, so totals always match.

## Features

### Must-have
- Create a trip with a name and copy its link.
- Add friends by name.
- Add an expense: description, payer, amount in ₹, people sharing it (everyone ticked by default).
- List of expenses, with edit and delete.
- Per person: **paid**, **their share**, and **balance**, shown as "has to pay ₹X", "gets back ₹X" or "settled".
- A short "who pays whom" list.
- Tap a person to see exactly whom they have to pay and how much (or who has to pay them), for example "Neha pays Priya ₹600 and Arjun ₹150".
- Clear messages for missing or wrong entries.
- Phone-first layout.
- Data stays online and is the same for everyone with the link.
- Mark a suggested payment as paid (with undo), so balances update.

### Nice-to-have
- Share the summary to WhatsApp.
- Total trip spend and spend per day.
- Unequal splits.
- Download the expense list.

