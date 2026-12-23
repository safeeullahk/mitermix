# MiterMix

[Use the planner](https://safeeullahk.github.io/mitermix/) or download this repository, extract it and open docs/index.html offline. No account, server, tracking or dependencies in the app.

## At the cutting table

Label 2–16 equal-width scraps A, B, C and so on. Enter their **raw lengths** in inches to the nearest eighth, as decimals. Enter the quilt dimensions, the closing seam position measured from the left along the top edge, a minimum corner clearance and a loss per join. Rotate the quilt first if you want to close on another edge.

For 45° joins, use the unfolded strip width as the loss. For straight joins, use two seam allowances. The closed loop has one join per strip. Choose Best order, compare with As listed, then print or save the CSV. The sample puts four seams on corners. The best order E D C B A raises the nearest join distance to 10 inches. Try an 11-inch buffer to see why a different closing position might be needed.

Each start is measured clockwise from the preceding corner. The span is center of join to center of next join. All surplus is on the last piece. Keep full working tails and fit in place before cutting. This is flat geometry. It excludes stretch, miter consumption, fabric defects and the extra room needed for the final seam. Check that your method has enough slack and choose a generous buffer. Labels in the table disambiguate overlapping markers.

## Method and limits

For each subset the length fixes the next seam position. Dynamic programming keeps the greatest minimum clearance to any corner for that subset, then reconstructs one optimal order. All pieces must be used. Each finished span including the last must be at least one inch. Ties need not minimize the number of conflicts. This is not a yardage estimator or automatic cut authorization.

Run node --test tests/core.test.cjs with Node 22+. For browser tests install Playwright 1.57.0 and Chromium as shown in .github/workflows/test.yml, make a views directory and run node tests/browser.cjs. The tests exercise mobile and desktop, validation, CSV export and printing.
