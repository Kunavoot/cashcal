# Cashcal Design Spec

Date: 2026-12-22  
Status: approved

## Purpose

Cashcal is a single-page web app for cashier change-making practice. The player is given a target change amount, then picks Thai banknotes, coins, and satang until the tray matches that amount.

This is practice, not a live cash register. There is no product price, no customer payment, and no backend.

## Confirmed requirements

- Practice mode: show only the change amount to make, for example `37.50`.
- The target can be typed or rolled with a dice button.
- Dice range is `0–999` baht, with about `1/10` chance of a satang remainder.
- Allowed satang endings: `.00`, `.25`, `.50`, `.75`.
- Denominations, high to low: `500`, `100`, `50`, `20`, `10`, `5`, `2`, `1`, `0.50`, `0.25`.
- No `1000` banknote.
- Left tray is the cash stock. Clicking a piece moves one of that denomination to the right tray.
- Right tray is the change being assembled. Clicking a piece returns one of that denomination to the left tray.
- Money movement between trays is animated.
- Clear resets only the picked money. The target stays.
- Confirm reports the difference when wrong. When correct, the player chooses to roll again or pause.

## Assumptions

- Unlimited stock of every denomination.
- The player may pick more than the target, then return pieces from the right tray.
- Changing to a new valid target starts a new round and clears the picked money.
- The app is a responsive single-page web UI for desktop and mobile.
- Internal money math uses integer satang.

## Out of scope

- Bill total and customer payment simulation.
- Limited cash-drawer counts.
- Score history, accounts, or saved sessions.
- Backend, database, or authentication.

## Screen layout

Recommended layout: cashier counter.

### Top: target

- Label: `ยอดที่ต้องทอน`
- Large amount field that can be typed.
- Dice icon button beside the field.
- Validation error appears under the field.

### Middle: two trays

Left tray, `คลังเงิน`:

- Banknotes: `500`, `100`, `50`, `20`
- Coins: `10`, `5`, `2`, `1`
- Satang: `0.50`, `0.25`
- Each piece shows its value and is fully clickable.
- Left-tray pieces stay available even after they are picked, because stock is unlimited.

Right tray, `ถาดทอน`:

- Shows only denominations with count greater than 0, such as `100 × 2`.
- Clicking a visible group returns 1 of that denomination.
- Shows running total such as `ทอนแล้ว 35.00`.

### Bottom: actions and result

- Live comparison of target versus picked total.
- Difference is hidden until Confirm is pressed.
- Buttons: `ล้าง` and `ยืนยัน`.
- Result area for difference, success, `สุ่มต่อ`, and `พัก`.

### Responsive behavior

- Wide screens: left tray and right tray side by side.
- Narrow screens: stock tray above change tray.
- Interaction stays the same on both layouts.

## Interaction rules

### Moving money

- Picking is enabled only in `playing` and `wrong`, and only when a valid target exists.
- Click a left-tray piece: add 1 of that denomination to the right tray, animate left to right.
- Click a right-tray piece: remove 1 of that denomination from the right tray, animate right to left.
- Repeated clicks are allowed.
- Counts update immediately. Flying-money animation may lag behind the count.
- Rapid clicks during animation are allowed.

### Clear

- Clears only `picked`.
- Target amount stays.
- Disabled when the right tray is empty.
- Available in `playing`, `wrong`, `success`, and `paused` whenever the tray is not empty.
- Clears difference or success feedback.
- If a valid target exists, Clear returns the round to `playing` and unlocks picking.

### Confirm

- Enabled only when a valid target exists.
- Disabled when the target is empty or invalid.

If the picked total does not match:

- Stay in the round.
- Show the difference, for example `ยังขาด 2.50` or `เกินไป 1.00`.
- Keep the tray contents so the player can add or return pieces.
- Hide the difference message after the player changes the tray or presses Clear.

If the picked total matches:

- Show `ทอนถูกต้อง`.
- Lock money picking.
- Show `สุ่มต่อ` and `พัก`.

`สุ่มต่อ`:

- Roll a new target.
- Clear the tray.
- Start the next round.

`พัก`:

- Keep the successful target and tray visible.
- Do not require Confirm again.
- Typing a new valid target or pressing the dice starts a new round, clears the tray, and unlocks picking.

## Target input and dice

### Typing

- Accept integers and decimals such as `37`, `37.5`, `37.50`.
- On blur or Confirm, normalize to 2 decimal places: `37` → `37.00`, `37.5` → `37.50`.
- Empty input means there is no target. Picking and Confirm stay disabled.
- If the player edits the field to an invalid value, the current round stays as-is until the value becomes valid or empty.
- An empty field after a round has started returns the app to `idle`, clears the tray, and disables picking.
- A newly valid amount that differs from the current target starts a new round and clears the tray.
- Blurring with the same normalized amount as the current target does not reset the tray.

### Valid values

- Range: `0.00` to `999.75`
- Decimal endings allowed: `.00`, `.25`, `.50`, `.75`
- Reject values such as `1000`, `-1`, `37.30`, or letters.
- Error copy: `ใส่ยอดได้ 0.00–999.75 และทศนิยมได้แค่ .00 .25 .50 .75`
- Invalid input does not start a new round.

### Dice

- Always rolls a new target, even if a target is already shown.
- Baht part is an integer from `0` to `999`.
- About `1/10` of rolls include satang.
- When satang appears, choose only `.25`, `.50`, or `.75`.
- When satang does not appear, the ending is `.00`.
- Play a short dice animation, then show the new amount.

### Target `0.00`

- Valid practice target.
- Success requires an empty tray.
- Any picked money is reported as overage.

## Round state

States:

- `idle`: no valid target
- `playing`: valid target, tray editable
- `wrong`: Confirm failed, difference visible
- `success`: Confirm passed, waiting for next action
- `paused`: success acknowledged, tray remains visible and locked

State fields:

- `targetInput`: raw text in the amount field
- `targetAmount`: validated amount, or none
- `picked`: count by denomination, for example `{ "100": 2, "0.5": 1 }`
- `roundStatus`: one of the states above
- `feedback`: difference text, success text, or empty

Transitions:

1. A new valid typed target, or any dice roll, sets `targetAmount`, clears `picked`, and enters `playing`.
2. Empty target input clears `picked` and returns to `idle`.
3. Left-tray click increments one denomination.
4. Right-tray click decrements one denomination, not below zero.
5. Clear empties `picked` and returns to `playing` when a valid target exists.
6. Confirm compares picked total with `targetAmount`.
7. Mismatch enters `wrong` and stores the difference.
8. Match enters `success` and locks picking.
9. Pause enters `paused`.
10. Next roll or a new valid typed target starts a new round in `playing`.

## Architecture

Stack:

- Vite
- React
- TypeScript
- Client-only state
- No backend

Money helpers work in integer satang:

- `0.25` baht = `25` satang
- `1` baht = `100` satang
- Display converts satang back to 2-decimal baht

### Components

- `TargetAmount`: amount field, dice button, validation error
- `CashTray`: left stock tray
- `ChangeTray`: right picked tray and running total
- `MoneyPiece`: one denomination, used on both sides
- `ActionBar`: Clear and Confirm
- `ResultPanel`: difference, success, next roll, pause
- `FlyAnimation`: overlay for pieces moving between trays

### Data flow

1. Player types a target or rolls the dice.
2. The app validates the target. A new valid value, or a dice roll, starts a new round.
3. Left click updates `picked` and plays a fly animation to the right.
4. Right click updates `picked` and plays a fly animation to the left.
5. Picked total is derived from `picked` on every render.
6. Clear resets `picked`.
7. Confirm compares totals and updates `roundStatus` plus `feedback`.

## Error handling

- Invalid target: show the field error, disable Confirm, do not start a round, and keep the current tray until the input is corrected or cleared.
- Empty tray: disable Clear.
- `success` and `paused`: ignore tray clicks.
- Missing denomination in the right tray: ignore the click.
- Dice and valid target changes always clear stale tray state and feedback.

## Testing

- Dice results stay in range.
- Satang endings are only `.00`, `.25`, `.50`, `.75`.
- About `1/10` of a large sample of rolls include satang.
- Valid typed amounts normalize correctly.
- Invalid typed amounts are rejected.
- Add and remove update counts and totals.
- Clear keeps the target and empties the tray.
- Confirm reports shortfall, overage, and exact match.
- Success offers next roll or pause.
- Pause keeps the solved tray until a new round starts.
- `0.00` succeeds only with an empty tray.
- Satang arithmetic stays exact, for example `0.25 + 0.50 = 0.75`.

## Visual direction

- Clean cashier-counter look, high contrast, large tap targets.
- Denomination value must be readable without relying on color alone.
- Banknotes, coins, and satang should be visually distinct groups.
- Animation should make the source tray and destination tray obvious.

Exact colors, type, and illustration style are implementation details, as long as the layout and rules above stay intact.
