# Geometry model

Sheet Harbor works exclusively with rectangular stock, repeated equal rectangular inserts and horizontal shelves (rows). All inputs and coordinates are integer tenths of a millimetre. The dimensions 215.9 mm and 279.4 mm can therefore be held without binary decimal approximation. A stock area value is in hundredths of a square millimetre; displayed square millimetres divide the integer by 100.

## Available dimensions

For stock width W, height H and uniform edge margin M, the interior is W − 2M by H − 2M. Negative or zero interior is rejected. G denotes the nonnegative uniform gap. For one rectangle orientation with width w and height h, a complete row can contain floor((W − 2M + G)/(w + G)) rectangles. The +G permits the last rectangle without an unnecessary trailing gap. The corresponding recurrence row cost is h+G; its capacity is H − 2M + G. This similarly accounts for no trailing gap after the final row.

When rotation is permitted, a second type exchanges w and h. Square shapes need only one equivalent type. Width exceeding available space yields zero row count. Such types are skipped. Comparing the two pure grids independently provides the number of rows with one type, times the number of pieces in the row. The best allowed grid uses only permitted orientations; the rotated comparison is always displayed but does not count as an allowed result when rotation is disabled.

## Recurrence and reconstruction

At every height capacity c, keep the strongest candidate from not allocating a row (zero pieces) or taking a full feasible row and a previously solved capacity c minus that row's cost. Maximize number of pieces. For equal counts prefer less occupied height (including the internal transformed gap measure); for equal height prefer fewer rows. Exact remaining ties favor the first examined orientation, making reconstruction deterministic. The recurrence reads only strictly smaller capacities because every insert height is positive. It iterates over at most two row definitions and a few thousand integer height capacities. No recursion, randomized search or network computation is needed.

Walk backward from the final chosen capacity while it has a row choice. Append each chosen row at the current top coordinate, starting at margin M. Its rectangles begin at x=M and advance by width+G. The following row begins after height+G. Every drawing rectangle is derived from these coordinates. The same row objects feed the text ledger, so the receipt and visualization cannot diverge through a separately defined illustration.

Within this model, every feasible partially filled row can be filled to its row capacity without compromising subsequent rows. Any layout with these shelf constraints is represented by a sequence of one or two row types. The recurrence examines all such sequences through optimal substructure. It does not solve more general mixed-orientation rectangle packing, which may allow better results using space at the right of a short row or interlocking arrangements.

## Worked example

For A4 210×297 mm, 5 mm edge margins and 3 mm gap, the usable width and height are 200 and 287 mm. The default 50×40 mm shape fits three unrotated rectangles per row (floor(203/53)). Rotated it fits four per row (floor(203/43)). With effective height 290, unrotated rows cost 43 and rotated ones cost 53. Six original rows give 18; five rotated rows give 20. Three of each cost 288 with total 21. The reconstructed rows leave no trailing gutter requirement, so actual last edge is within the margin.

Twenty-one 2,000 mm² shapes occupy 42,000 mm². The full stock area is 62,370 mm². Unused stock area is therefore 20,370 mm², and utilization is 100×42,000/62,370 ≈67.34%. The area-only bound floor(200×287/2,000)=28 is independent of row constraints and is not itself attainable evidence.

## Validation and oracle

Input strings accept whole numbers only: inserts 10–300 mm, edge margins 0–40 mm and gaps 0–20 mm. No decimals, signs, exponents or blank input. Stock definitions are bounded and validated when loaded. The native test independently enumerates counts of original rows and calculates the maximum number of rotated rows that fit in the remaining height for each original count. It compares the maximum count to the dynamic program for 864 combinations of the three stocks, six widths, four heights, three margins, two gaps and both rotation policies. It also checks every rectangle's dimensions, margins, pairwise nonoverlap with gap, area sum, count and upper bound. The known examples, no-fit states, invalid inputs and final gutter boundaries are checked separately.

The application is a classroom arithmetic model only. It omits tolerance stacking, irregularity, production steps, manufacturing safety, printer limits and resource lifecycle impacts. No real-world decision should depend on it.
