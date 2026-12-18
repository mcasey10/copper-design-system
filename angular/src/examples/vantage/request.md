Build Vantage, our tool for selling from an investment account, in this app, with the Copper design system. Build all of
it: every screen, dialog and state below.

What the screens are for
An investor needs to raise cash and has to decide what to sell. Most are retired or close to it, hold several stock and
bond funds in three accounts, and treat the tax and the balance of their portfolio as two decisions. Vantage makes them
one. The investor says how much to raise; the tool recommends which funds to sell, keeping the tax low while moving the
portfolio toward its target mix. The investor can take the recommendation, change it by hand down to single lots, compare
up to three versions side by side, then review and submit the order.

What's on them
The pictures named here are in design/, each a .png. They show the screens as an earlier version had them.

Every screen
- A header: the mark, the letter V; "Personal investments"; and six links: Search, Support, Messages (with a count of 1),
  Documents, Profile, Log off.
- Under it a row of five: Dashboard, a plain link, and four menus, Transact being the current one.
  - Portfolio: Balances, Holdings, Activity, Performance, Allocation
  - Transact: Sell & Rebalance, Buy funds, Exchange funds, Transfer cash, Transaction history
  - Products: Mutual funds, ETFs, Bonds, Money market funds
  - Resources & education: Learning center, Tax center, Retirement planning, Calculators
- Under that the section's tabs: Dashboard, Balances, Holdings, Activity, Performance, Allocation, and Sell & Rebalance,
  the selected one. At the right end, Demo settings.
- Sell & Rebalance opens Entry, and Transaction history its screen. Every other link, menu item and tab opens one page,
  "Not in this example": "This example covers Sell & Rebalance. The rest of the site isn't built.", with a link, "Back",
  to where the investor was. No link leads nowhere.

Entry (01-entry, 01-entry-amount)
- "How much would you like to sell?", the amount, and Get recommendation, which can't be pressed until there is an amount.
- Under them: "Enter the amount you'd like to raise from your portfolio. We'll generate a fund sell recommendation that
  minimizes your tax impact while keeping your portfolio on target."
- Automated and Manual, as on every screen where funds are chosen. Automated is selected; Manual opens Manual.

Automated (02-automated, 02-automated-three-funds, 02-automated-traditional-ira, 02-automated-roth-ira)
- The total sell amount with Recalculate and, at the right of the same row, the optimization priority, Tax-first or
  Balance-first.
- A band that sums up the sale:
  - for the taxable account, the sale's total and its share of the portfolio, the tax bracket with Change, the year's
    realized gains, the estimated short-term and long-term gains, the estimated net tax, and the impact;
  - for the traditional IRA, the ordinary income rate with Change in place of the tax bracket, one gain or loss "(no tax
    impact)", the estimated ordinary income tax, and the early withdrawal penalty, N/A; no realized gains for the year;
  - for the Roth IRA the same, with the tax status "Tax-free (qualified)" in place of the rate and no Change.
- Breakdown opens the steps of the tax under the figure (02-automated-breakdown, 02-automated-traditional-ira-breakdown,
  02-automated-roth-ira-breakdown). Why? says why no early withdrawal penalty applies (02-automated-traditional-ira-why,
  02-automated-roth-ira-why).
- The impact: how far the sale moves stocks and bonds, and whether that is toward the target or away from it. Beside it,
  Target allocation.
- The three accounts, always in this order: taxable brokerage, traditional IRA, Roth IRA. Each shows its name, the end of
  its number, its mix and its balance; the traditional IRA also "Remaining 2026 RMD" and the amount. One is active, the
  taxable account to begin with, and its funds are listed under it.
- Each recommended fund: its name and symbol, the shares and balance held, the amount to sell, the cost basis method, the
  gains by term, its own tax before netting (in an IRA N/A, never $0.00), its impact, and a plain sentence about that
  fund's part of the sale.
- Review order, the main action, and Go to Scenario Analysis.

Manual (05-manual, 05-manual-fund-chosen, 05-manual-amount, 05-manual-two-funds, 05-manual-from-automated,
05-manual-traditional-ira, 05-manual-roth-ira)
- The same band, without an amount above it. It shows dashes until there is an amount. Breakdown as before
  (05-manual-breakdown).
- The same accounts, and every fund in the active account, the ones being sold first. A fund not being sold shows its name,
  symbol, shares and balance, and Sell. Sell opens a fund's row; Cancel takes the fund out of the sale
  (05-manual-fund-cancelled).
- A fund being sold adds the amount to sell; Sell all shares (05-manual-sell-all); the method with Edit; the figures and
  the same sentence as in Automated; and Lot details.
- Reset to system recommendation, then Review order and Go to Scenario Analysis.

Lot detail (07-lot-detail, 07-lot-detail-fifo, 07-lot-detail-average-cost, 07-lot-detail-specid,
07-lot-detail-specid-shares, 07-lot-detail-specid-all)
- It is the same screen as Manual with one fund opened to its lots, and it must work for any fund in any account.
- Its long-term lots, then short-term lots. Each lot: shares to sell, shares owned, total cost, the gain or loss in all and
  per share, the estimated proceeds, and the date acquired.
- The totals under them: shares, cost, gain or loss, proceeds, and "Price as of 04/11/2026" with the price per share.
- For average cost, one line for the whole holding: average cost has no lots to choose.
- For a lot worth waiting for, a notice: "Your estimated tax goes down by $227.09 if you wait until this lot becomes
  long-term, in 224 days." The fund itself says "Wait & save $227.09". The data file marks these lots, with the saving and
  the days.
- The other accounts can be opened to look at, their funds read-only (07-lot-detail-other-accounts, from a still earlier
  version), but accounts can't be switched here.

Scenario Analysis (08-scenarios, 08-scenarios-accounts, 08-scenarios-two, 08-scenarios-one)
- A strip: the tax rate with Change, the year's realized gains, the account new scenarios are for, and "Federal rates only
  · consult a tax professional". It follows the active account as the band does.
- It compares up to three saved scenarios side by side. Nothing is edited here. Each shows:
  - its number and account; what it is, System recommendation with its priority, or Custom; and its menu;
  - its funds with amount, method, gains by term and tax;
  - its tax summary, as Review order has it, with Breakdown, and Why? on an IRA's (08-scenarios-breakdown);
  - its effect on the mix of stocks, bonds and reserves, as bars and as figures: current, target, after the sale and the
    gap that's left;
  - a sentence that sums it up: the net tax, what any losses offset, and which class ends furthest from its target;
  - Edit scenario and Review order.
- Add scenario, while there are fewer than three.
- Which scenarios are there, and in what order:
  - Every visit starts with none saved. They aren't kept between visits, and Reset demo goes back to this same start.
  - The first time Scenario Analysis is opened in a visit, the investor's sale comes first and the engine's sample
    scenarios fill the places left, up to three, leaving out one the same as the sale. They are added this once: one that
    is deleted comes back only with the next visit or Reset demo.
  - From then on, the scenario saved or edited last comes first. The numbers follow the places, so it is Scenario 1.
  - When a new sale arrives with three saved, it goes first and the oldest is removed, quietly, with no message: the
    engine's samples before any of the investor's own, the last in the row first. A sample the investor has edited is the
    investor's own.

Review order (09-review-order, 09-review-order-manual, 09-review-order-traditional-ira, 09-review-order-roth-ira)
- Order summary: the account and the total, then a sentence for the whole sale.
- The funds: method, amount, gain or loss with its term ("+$1,322.31 ST"), and tax, with the total amount.
- The estimated tax: the tax worked out step by step, from the gains by term and the losses to the net taxable gain and the
  federal tax; in an IRA, the gain or loss "(no tax impact)", the tax and the penalty. Breakdown and, in an IRA, Why?
  (09-review-order-breakdown).
- The proceeds: gross proceeds, the tax and the net proceeds.
- Where the proceeds go (the account's settlement fund), when (1–2 business days), and the tax year, 2026.
- Said once and quietly: "All tax figures above are estimates based on federal rates only. State taxes are not included.
  For complex tax situations, a tax professional can help you evaluate these figures before executing."
- Submit order, the main action, and Cancel.

Order submitted (10-order-submitted, 10-order-submitted-traditional-ira, 10-order-submitted-roth-ira)
- The good news: "Order submitted successfully", "Your sell order has been placed and is being processed. Order number
  ORD-000123", and when and where the proceeds settle. Then the sentence for the whole sale, in the past: Sold, not Selling.
- Order summary: what was sold, with the account, and for each fund its method, amount and gain or loss.
- Tax summary. In the taxable account it opens with "You saved an estimated $1,518.07 against selling the oldest lots
  first." and ends with the year's realized gains with this sale added. Breakdown and, in an IRA, Why?
  (10-order-submitted-breakdown).
- The portfolio's value after the sale, and its mix before, after and at target, as bars and as figures.
- What happens next, four steps, the first one done: Order submitted; Execution at the day's price; Settlement; Tax lot
  update.
- Start a new sale, the main action, and View transaction history.

Transaction history (11-history, 11-history-two, 11-history-traditional-ira)
- The year so far: short-term and long-term gains realized, "Est. total tax YTD" (the tax on the transactions listed), and
  the tax year with the rates.
- The transactions, how many there are ("2 transactions"), newest first. Each: its date, order number and status,
  Executed; its funds with method, amount, gain or loss and tax; the total sold, the net taxable gain, the estimated net
  tax and the effective rate; and where and when the proceeds settle.
- Back to Fund Selection.

The dialogs
- Change tax bracket (03-tax-bracket, 03-tax-bracket-status, 03-tax-bracket-range): first the filing status, then the
  income range, which gives both rates. Before Apply it says the rates it will set and the ones it replaces. Married Filing
  Separately isn't offered, and the dialog says why.
- Set target allocation (04-target-allocation, 04-target-allocation-not-100, 04-target-allocation-changed): stocks, bonds
  and reserves, three whole percentages and a bar that follows as they are typed. They must total 100%: until they do, the
  dialog says so with the total so far, and Save allocation can't be pressed.
- Choose a cost basis method (06-cost-basis-method, 06-cost-basis-method-chosen): five methods, each with the explanation
  beside it in the picture.
- Reset to system recommendation? (05-manual-reset)
- Switch to Automated mode? (05-manual-switch)
- Switch to the traditional IRA? (no picture; named for the account chosen): "The funds and amounts you entered will be
  lost. The sale starts again from this account's recommendation for the same total." Switch account, and Cancel.
- Delete Scenario 2? (08-scenarios-delete): a warning, with the main action first.
- Demo settings (12-demo-settings, 12-demo-settings-tips-cleared, 12-demo-settings-reset). The pictures don't show the
  first two parts, which are new. From the top:
  - a quiet note: "The accounts, funds and figures are fictional, and no order is placed."
  - "Appearance": "Theme", Patina or Reference, and "Density", Default or Compact. Each changes every screen at once.
  - "Coach marks", this dialog's name for the tips: "Closes every coach mark, as if Got it had been pressed on each.", and
    Clear all coach marks, which then says "All coach marks cleared".
  - "Reset demo": "Puts the portfolio, the target, the tax bracket, the coach marks, the theme and the density back to how
    they started, and clears the transactions and the scenarios.", and Reset demo, which asks first: "Reset all demo data?
    This can't be undone."

The tips
A small beacon marks each. Pressing it opens the tip; one is open at a time. Got it closes it and takes its beacon away for
good.
- On every screen: the selected tab (01-entry-tip-navigation): "Only Sell & Rebalance is built in this example." And
  Demo settings: "Demo settings isn't part of the product. It changes the look, clears the coach marks, or resets the demo
  to how it started."
- In Demo settings, beside Appearance: "See the same screens in another theme or density. No figure changes."
- Where funds are chosen: Automated and Manual (01-entry-tip-modes): "Automated mode recommends which funds to sell and how
  much, keeping your estimated tax low while moving your mix toward its target. Manual mode lets you choose the funds, the
  cost basis method and the lots yourself."
- Automated: Optimization priority, the tax bracket, the year's realized gains, and Scenario Analysis
  (02-automated-tip-priority, 02-automated-tip-tax, 02-automated-tip-ytd, 02-automated-tip-scenarios). The first says:
  "Tax-first keeps your estimated tax as low as it can. Balance-first moves your mix closer to its target first."
- Manual: Est. net tax, the cost basis method, Impact on a fund whose class is over its target, a fund that would sell at a
  loss, and Lot details (05-manual-tip-tax, 05-manual-tip-cost-basis, 05-manual-tip-impact, 05-manual-tip-loss,
  05-manual-tip-lot-details). A tip that belongs to a row shows on the first such row only.
- Lot detail: the lot worth waiting for (07-lot-detail-tip-waiting), with the days from the data.
- Order submitted: View transaction history (10-order-submitted-tip-history): "Shows every transaction so far. Reset demo,
  in Demo settings, clears them."
The other tips' words are in the pictures.

Rules
- The tax engine works out every figure: what to sell, every gain, tax, rate, saving and percentage, and the portfolio
  after a sale. The screens call it and show what it returns. They never work out a tax figure, not even a sum of two.
- One account at a time. The sale is made from the active account but judged against the whole portfolio.
- The default rates are 24% for short-term gains and 15% for long-term gains.
- A fund's own tax is before netting. The sale's tax is after its gains and losses are netted. In a traditional IRA the
  whole amount is taxed as income; in a Roth IRA nothing is.
- Specific identification, "Spec ID", means the investor chooses the lots, so the sell amount is the lots' total and can't
  be typed. It can't be chosen in a traditional IRA, and the dialog says so: "Not available in a traditional IRA."
- The year's realized gains count the taxable account only. An IRA's sale leaves them as they were.
- It is an order from Review order to Order submitted, and a transaction in the history. Its number is the order number:
  the first is ORD-000123, the next ORD-000124.
- Every order is placed on 04/11/2026, the sample's own date. Show dates as MM/DD/YYYY and no times.
- "Sell" and "sale", never "withdraw", except the IRA's early withdrawal penalty. No urgency, no "you should".

Where the pictures differ from this, this wins. In particular:
- The pictures show another look: round buttons, a green band, a red line under the tab. Take their content, order and
  layout. The look, and how each control behaves, come from Copper.
- A grey square covers the mark. The header's row starts with "Advice services" and has "Products & services": leave the
  first out and call the second "Products".
- 24 pixels at each side of the page, not 32.
- "Taxable brokerage", not "Taxable Brokerage". Shares always with three decimals: 1,597.000. "Spec ID" and "Avg
  Cost", one way everywhere. The full "Cost basis method" in a fund's row, "Method" in a scenario, an order and the history.
- In a fund's row, its impact names "US equity" or "International equity"; the band and the scenarios say "Stocks". The
  funds' sentences say "US equity" too, not "domestic equity".
- The sentence under a scenario is the engine's, not the funds' sentences the pictures have there.
- The year's long-term gains after the traditional IRA's sale are $8,750.00, not $8,184.79 (11-history-traditional-ira).
- An impact's color says toward or away from the target, not up or down, and never alone.
- The remaining distribution is $3,667.92, not $3,668.00. Waiting saves $227.09 in 224 days, not $37.03 in 223. The price is
  as of 04/11/2026, not 05/27/2026.
- On Lot detail, the sentence on the open fund is the one it has in Manual, never the fixed one in the pictures.
- An account's funds are in the data file's order. The pictures have another.
- "State tax: not included", not "$0.00".
- "Order number" and ORD- and six digits, not "Confirmation #txn-…". "Order summary" on Order submitted, not "Transaction
  summary". "Executed", not "Completed".
- In the history, an IRA's transaction names the account it came from, never "Brokerage", and its funds' tax is N/A.
- Nothing says "this session": the transactions are still there at the next visit.
- "Cost basis: learn more" and "View definitions" led nowhere: leave them out, and the sort arrows on the lots too.

What the investor can do
- Change the amount. Nothing else changes until Recalculate, which can be pressed only when the amount is a new one
  (02-automated-amount-changed, 02-automated-recalculated). Enter in an amount field does what its button does. An amount is
  written as dollars and cents when the field is left.
- Choose Tax-first or Balance-first: it replaces the recommendation in place (02-automated-balance-first).
- Choose the active account. In Automated, choosing another account recommends from that account at once, for the same
  amount, with no question. In Manual the sale starts again from that account's recommendation for the same total; if the
  investor has changed anything by hand, ask first.
- Press Change, beside the tax rate, on any screen that has it. Every figure on every screen follows at once, the saved
  scenarios too (03-tax-bracket-applied). The dialog opens with the last choice still selected (03-tax-bracket-again).
- Set a new target. Saving works the sale out again for the new target (04-target-allocation-saved).
- Build the sale by hand. Opened from Entry, no fund is chosen. Opened from Automated, the recommended funds and amounts are
  filled in. A fund's figures, the band and Lot details follow as the amount is typed. Sell all shares fills in the fund's
  whole balance; unchecking it clears the amount.
- Choose a method with Edit, beside the method. Continue applies it and works the sale out again. Specific identification
  starts from the lots the last method chose (05-manual-specid).
- Open a fund's lots: Lot details opens them once the fund has an amount, or its method is Spec ID; Lot details again closes
  it. With Spec ID, enter the shares to sell from each lot, or All; the fund, its totals and the band follow. The lots are
  read-only under every other method. A change here never takes another fund out of the sale. Everything else on the screen
  works as it does in Manual.
- Reset to the recommendation. The link is there only once something differs from the recommendation, and never when there
  isn't one. Confirming brings the recommended funds and amounts back and stays in Manual.
- Go back to Automated. With nothing changed, it just switches. With changes, the dialog asks: Save as scenario saves the
  sale and switches, Discard and switch drops it, and closing the dialog stays in Manual with everything as it was.
- Go to Scenario Analysis, which saves the sale as a scenario and opens the comparison. A sale already saved isn't saved
  again.
- Use a scenario's menu (08-scenarios-menu). Duplicate puts the copy first (08-scenarios-duplicated has it last) and can't
  be chosen when there are three. Delete asks first.
- Edit scenario opens it where it was built, Automated or Manual, with its account, amounts, methods, lots and priority
  (08-scenarios-edit). Going to Scenario Analysis again updates that scenario instead of adding one.
- Review order on a card reviews that card's sale. Cancel goes back to the screen it was opened from, with everything as it
  was.
- Submit order. A second press does nothing.
- Start a new sale. The next sale starts from what the last one left: the balances, the lots and the year's realized gains
  (02-automated-second-sale).
- Change the theme or the density in Demo settings. The screen behind follows at once, and nothing else changes.
- A fund's symbol is a link. It opens "Not in this example": there are no fund pages.

States to handle
- An amount cleared (02-automated-no-amount): Recalculate can't be pressed, and the last recommendation stays.
- An amount that is more than the account holds (02-automated-over-balance, which is wrong: it shows $200,000 and orders
  $131,592.00). Mark the field and say what the account holds: "The Roth IRA holds $131,592.00. Enter that or less." Show no
  recommendation, and neither way on, until it's put right. The same for a fund's amount in Manual ("You hold $231,884.40
  of this fund. Enter that or less.") and a lot's shares ("This lot has 150.000 shares. Enter that or fewer.").
- Spec ID with no lot chosen (05-manual-specid-no-lots): neither way on can be pressed, and the screen says why: "Enter lot
  quantities for all Spec ID funds before reviewing your order." On Lot detail, with no shares entered, the fund's amount is
  $0.00, its figures are dashes and there are no totals.
- No scenarios (08-scenarios-none): "No scenarios to compare", and the way back to choosing funds.
- No transactions (11-history-none): "No transactions yet". The year's realized gains are still the portfolio's.
- A browser that has been here before. The portfolio, the transactions, the target, the tax bracket, the tips closed, the
  theme and the density are still there when the page is opened again, kept in the browser. A sale in progress isn't.
- Everything usable with the keyboard alone. Figures that change are announced by a screen reader without moving the focus.
- Nothing said by color alone.

What you have
- src/engine/: the tax engine. Its comments say what each file gives. In short:
  - portfolio.ts reads the data file; index.ts recommends a sale and works out its tax and Breakdown's steps;
  - manual.ts works out a sale built by hand, its starting lots and the lots' totals;
  - target.ts sets a new target (withTarget) and gives a sale's effect on the mix: the change, the gap, toward or away;
  - scenario-builder.ts saves a sale as a scenario, with its sentence; sample-scenarios.ts has the three samples
    (sampleScenarios);
  - order.ts gives a sale's figures, for the band as for an order, the saving, the order number, the record for the
    history and the portfolio after;
  - plain-summary.ts writes the sentences about a sale and the two IRA notes; tax-breakdown-display.ts Breakdown's lines;
    tax-brackets-2026.ts the filing statuses and income ranges; format.ts money, shares and account names.
- data/vantage-2026-04.json: the sample portfolio: three accounts, seven holdings and their 43 lots, prices, the target,
  the year's realized gains, the required distribution and the default rates. All of it is fictional. Use it as it is.
- design/: the pictures named above, at 1440 wide.

Constraints
- One app that keeps its screens as states of its own: no web addresses for them, and no router or other package
  for it.
- A window 1440 wide. Below that the page scrolls sideways.
- Patina and default density to begin with; Demo settings switches them.
- Don't install other UI libraries or add dependencies. Where Copper doesn't cover something, build the minimum you need
  from Copper's tokens and tell me what was missing.
- Don't change the engine, the data or the pictures.
- Don't add anything that isn't asked for here: no AI text, no assistant, no extra screens.

When you're done, finish with a short list:
1. The Copper components you used.
2. The MCP tools you found most useful.
3. Gaps in Copper: anything the screens needed that Copper didn't have.
4. Guesses you made.
