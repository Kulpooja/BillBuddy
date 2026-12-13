# Acceptance checks

The app passes when all of these are true. Checks 2 to 5 and 9 carry on from check 1.

1. **The Goa trip.** When I create the trip "Goa" with friends Asha, Ravi, Meera, add Asha paying 3000 for the hotel and Ravi paying 600 for dinner, both split between all three, I should see: Meera pays Asha 1200, Ravi pays Asha 600.
2. **One person.** When I tap Meera, I should see that Meera paid ₹0, has a share of ₹1,200 and has to pay Asha ₹1,200.
3. **Paying back.** When I mark Meera's payment as paid, I should see only Ravi's ₹600 left to settle. When I tap Undo, I should see Meera's ₹1,200 again.
4. **Changing and deleting.** When I change dinner to 900, I should see Meera pays Asha 1300 and Ravi pays Asha 400. When I then delete dinner, I should see Meera pays Asha 1000 and Ravi pays Asha 1000.
5. **Mistakes and memory.** When I enter an amount of 12.5, I should see a message asking for whole rupees, and nothing saved. When I reload the page, I should see the trip and the hotel still there.
6. **Empty trip.** When I create a trip and add no expenses, I should see "No expenses yet", a total of ₹0 and no "Settle up" button.
7. **Only some friends.** When Asha pays 900 for a cab split between only Asha and Ravi, I should see Ravi pays Asha 450, and Meera shown as settled.
8. **The leftover rupee.** When Asha pays 100 split between all three, I should see shares of ₹34, ₹33 and ₹33, and Ravi and Meera each paying Asha 33.
9. **A friend's link.** When I open the Goa link in a separate browser that has never seen it, I should see the same expenses, and an expense added there should appear in mine.
10. **Without the code.** When I open a made-up trip link, I should see "Trip not found", and asking the database directly for the list of trips should be refused.
