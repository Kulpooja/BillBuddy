# Test results (13 Dec 2026)

Run in Google Chrome on a Mac, at phone width (375px). Not yet tried on a real phone.

## Maths (`tests/calculations.html`): 11 of 11 passed
Includes a hand-calculated trip, ₹100 split three ways and 500 random trips.

## Click-through: 18 of 18 passed
- Create a trip and friends; empty and duplicate names are refused
- Add, edit and delete an expense; missing amounts and paise are refused
- Paid, share and balance shown; tapping a person shows whom to pay
- Settle up: mark as paid and undo
- Data is still there after a reload; an unknown link shows "Trip not found"
- No script errors
