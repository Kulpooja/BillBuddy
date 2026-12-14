# BillBuddy

Track shared spending on a group trip and see who pays whom.

## Open it
Double-click `index.html`. Nothing to install. It needs the internet.

## What it does
- Create a trip and add friends
- Add, edit and delete expenses in whole rupees, split equally, by exact amounts, by percent or by shares, with one or several payers
- Set an optional trip budget
- See what each person paid, their share and their balance
- Settle up and mark payments as paid
- Tabs for Home (what you owe, your trips), Insights (charts) and Profile (your name, theme)

Trip photos and their credits are in `images/`.

## Good to know (Version 1)
- Trips are saved online. Anyone with a trip link can see and change that trip. The long code stops strangers guessing it, but it is not real privacy.
- Share the trip link from the web version of the app. A link copied while running it on your own computer will not open for friends.
- "Your trips" lists only the trips opened in that browser. Keep the link.

## Check the maths
Open `tests/calculations.html`, or run `node tests/money.test.js` if you have Node.
